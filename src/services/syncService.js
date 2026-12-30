const STATE_KEY = 'expense-tracker:sync';
const PUSH_DELAY_MS = 800;
const RETRY_MS = 30000;
const TX_SIZE = 100; // documents per transaction (Firestore allows up to 500)
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function signature(e) {
    return [e.date, e.amount, e.category, e.note, e.accountId || 'account_default'].join('|');
}

function settingsSignature(data, theme) {
    return JSON.stringify([data.budget, data.categories, data.accounts || [], data.transfers || [], theme || '']);
}

const VALID_THEMES = new Set(['light', 'purple', 'blue', 'graphite', 'zen', 'green', 'anime', 'ghibli', 'onepiece']);

function mergeById(local, remote) {
    const result = new Map();
    (Array.isArray(local) ? local : []).forEach(function (item) { if (item && item.id != null) result.set(String(item.id), item); });
    (Array.isArray(remote) ? remote : []).forEach(function (item) { if (item && item.id != null) result.set(String(item.id), item); });
    return Array.from(result.values());
}

function freshState() {
    // meta:  expense id -> { sig, at, synced }   what we last saw / sent for each expense
    // tombs: expense id -> { at, synced }        expenses deleted here that the cloud may not know yet
    // maxAt: the newest edit time seen anywhere, so new edits always sort after it even if this clock is slow
    return { uid: null, cursor: 0, maxAt: 0, meta: {}, tombs: {}, settings: null, mergeSettings: false };
}

// All the sync logic lives here. It gets the app, the Firebase functions and the storage
// passed in, which keeps it easy to test without a real network.
export function createSync(deps) {
    const app = deps.app;
    const sdk = deps.sdk;
    const storage = deps.storage;
    const onUi = deps.onUi || function () { };
    const now = deps.now || Date.now;
    const online = deps.online || function () { return true; };
    const pushDelay = deps.pushDelay !== undefined ? deps.pushDelay : PUSH_DELAY_MS;

    let state = loadState();
    let user = null;
    let unsubs = [];
    let authUnsubscribe = null;
    let started = false;
    let loaded = { exp: false, set: false };
    let ready = false;
    let pushing = false;

    // Prevent deletion detection until the initial Firestore snapshot is loaded.
    let allowDeletionDetection = false;
    let pushTimer = null;
    let lastSynced = 0;

    // ---------- Small helpers ----------
    function loadState() {
        try {
            const saved = JSON.parse(storage.getItem(STATE_KEY));
            if (saved && typeof saved === 'object') return Object.assign(freshState(), saved);
        } catch { /* start fresh */ }
        return freshState();
    }

    function saveState() {
        try { storage.setItem(STATE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
    }

    function emit(phase, message) {
        onUi({ phase: phase, message: message || '', email: user ? (user.email || '') : '', displayName: user ? (user.displayName || '') : '', photoURL: user ? (user.photoURL || '') : '', lastSynced: lastSynced });
    }

    function handleError(err, operation = 'Unknown Firestore operation') {
        console.error('[Firestore Diagnostic]', {
            operation,
            code: err?.code,
            message: err?.message,
            uid: user?.uid,
            projectId: sdk.db?.app?.options?.projectId
        });

        emit('error', operation + ': ' + (err?.code || 'unknown'));
    }

    // ---------- Noticing local changes ----------
    // Compare what is in the app with what we last synced. Anything new or different is queued.
    function scan() {
        const data = app.getData();
        const stamp = Math.max(now(), (state.maxAt || 0) + 1);
        const seen = new Set();
        let stamped = false;

        data.expenses.forEach(function (e) {
            const id = String(e.id);
            seen.add(id);
            const sig = signature(e);
            const m = state.meta[id];
            if (!m || m.sig !== sig) {
                // A brand new item keeps its creation time (the id) so older cloud edits are not hidden by it
                const edited = !!(m || state.tombs[id]);
                const at = edited ? stamp : (Number(e.id) || stamp);
                if (edited) stamped = true;
                state.meta[id] = { sig: sig, at: at, synced: false };
                delete state.tombs[id];
            }
        });

        if (allowDeletionDetection) {
            Object.keys(state.meta).forEach(function (id) {
                if (!seen.has(id)) {
                    state.tombs[id] = { at: stamp, synced: false };
                    stamped = true;
                    delete state.meta[id];
                }
            });
        }

        const sSig = settingsSignature(data, typeof deps.getTheme === 'function' ? deps.getTheme() : '');
        if (!state.settings || state.settings.sig !== sSig) {
            state.settings = { sig: sSig, at: stamp, synced: false };
            stamped = true;
        }
        if (stamped) state.maxAt = stamp;
        saveState();
    }

    function hasUnsynced() {
        return Object.keys(state.meta).some(function (id) { return !state.meta[id].synced; }) ||
            Object.keys(state.tombs).some(function (id) { return !state.tombs[id].synced; }) ||
            !!(state.settings && !state.settings.synced);
    }

    // First time this account is used on this device: send everything we have, ask for everything they have
    function resetForNewUser(uid) {
        state.uid = uid;
        state.cursor = 0;
        state.tombs = {};
        Object.keys(state.meta).forEach(function (id) { state.meta[id].synced = false; });
        if (state.settings) state.settings.synced = false;
        state.mergeSettings = true;
        saveState();
    }

    // ---------- Taking in changes from the cloud ----------
    function cleanRemote(id, r) {
        const n = Number(id);
        const amount = Number(r.amount);
        if (!Number.isFinite(n) || !Number.isFinite(amount) || amount <= 0) return null;
        if (typeof r.date !== 'string' || !DATE_RE.test(r.date)) return null;
        return {
            id: n,
            amount: Math.round(amount * 100) / 100,
            category: typeof r.category === 'string' && r.category ? r.category.slice(0, 40) : 'Other',
            note: typeof r.note === 'string' ? r.note.slice(0, 80) : '',
            date: r.date,
            accountId: typeof r.accountId === 'string' && r.accountId ? r.accountId : 'account_default'
        };
    }

    function applyRemoteExpenses(changes) {

        // console.log('[Expense Sync] Remote apply inspection:', {
        //     changeCount: changes.length,

        //     deletedCount: changes.filter(({ r }) => r.deleted === true).length,

        //     activeCount: changes.filter(({ r }) => r.deleted !== true).length,

        //     firstThreeActive: changes
        //         .filter(({ r }) => r.deleted !== true)
        //         .slice(0, 3)
        //         .map(function ({ id, r }) {
        //             return {
        //                 id,
        //                 amount: r.amount,
        //                 category: r.category,
        //                 note: r.note,
        //                 date: r.date,
        //                 cleaned: cleanRemote(id, r)
        //             };
        //         })
        // });

        if (!changes.length) return;
        const data = app.getData();
        const byId = new Map(data.expenses.map(function (e) { return [String(e.id), e]; }));
        let changed = false;

        changes.forEach(function (change) {
            const id = change.id;
            const r = change.r;
            const remoteAt = Number(r.editedAt) || 0;
            if (remoteAt > state.maxAt) state.maxAt = remoteAt;
            const m = state.meta[id];
            const t = state.tombs[id];
            const localAt = m && !m.synced ? m.at : (t && !t.synced ? t.at : 0);
            if (localAt > remoteAt) return; // our newer change is waiting to be sent

            if (r.deleted) {
                if (byId.delete(id)) changed = true;
                delete state.meta[id];
                delete state.tombs[id];
                return;
            }

            const e = cleanRemote(id, r);
            if (!e) return;
            const old = byId.get(id);
            if (!old || signature(old) !== signature(e)) changed = true;
            byId.set(id, e);
            state.meta[id] = { sig: signature(e), at: remoteAt, synced: true };
            delete state.tombs[id];
        });

        if (changed) {
            data.expenses = Array.from(byId.values());
            app.applyData(data);
        }
        saveState();
    }

    function applyRemoteSettings(r) {
        const local = app.getData();
        const remoteBudget = Number(r.budget) > 0 ? Number(r.budget) : 0;
        const remoteCats = app.sanitizeCategories(r.categories);
        const hasRemoteAccounts = Array.isArray(r.accounts);
        const hasRemoteTransfers = Array.isArray(r.transfers);
        const remoteAccounts = hasRemoteAccounts ? r.accounts : (local.accounts || []);
        const remoteTransfers = hasRemoteTransfers ? r.transfers : (local.transfers || []);
        const remoteAt = Number(r.editedAt) || 0;
        if (remoteAt > state.maxAt) state.maxAt = remoteAt;
        const hasRemoteTheme = typeof r.theme === 'string' && VALID_THEMES.has(r.theme);
        const localTheme = typeof deps.getTheme === 'function' ? deps.getTheme() : '';
        const remoteTheme = hasRemoteTheme ? r.theme : localTheme;
        const remoteSig = settingsSignature({ budget: remoteBudget, categories: remoteCats, accounts: remoteAccounts, transfers: remoteTransfers }, remoteTheme);

        if (state.mergeSettings) {
            // First time with this account on this device: combine both sides instead of picking one
            state.mergeSettings = false;
            const have = new Set(local.categories.map(function (c) { return c.name.toLowerCase(); }));
            const extra = remoteCats.filter(function (c) { return !have.has(c.name.toLowerCase()); });
            const merged = {
                budget: local.budget || remoteBudget,
                categories: app.sanitizeCategories(local.categories.concat(extra)),
                accounts: mergeById(local.accounts || [], remoteAccounts),
                transfers: mergeById(local.transfers || [], remoteTransfers),
                theme: hasRemoteTheme ? remoteTheme : localTheme
            };
            if (settingsSignature(merged, merged.theme) !== settingsSignature(local, localTheme)) {
                local.budget = merged.budget;
                local.categories = merged.categories;
                local.accounts = merged.accounts;
                local.transfers = merged.transfers;
                app.applyData(local);
            }
            if (hasRemoteTheme && merged.theme !== localTheme && typeof deps.applyTheme === 'function') {
                deps.applyTheme(merged.theme);
            }
            const afterSig = settingsSignature(app.getData(), typeof deps.getTheme === 'function' ? deps.getTheme() : '');
            if (afterSig === remoteSig) {
                state.settings = { sig: afterSig, at: remoteAt, synced: true };
            } else {
                // The merged result differs from the cloud copy, so send it, with an edit time newer than anything seen
                const stamp = Math.max(now(), (state.maxAt || 0) + 1);
                state.maxAt = stamp;
                state.settings = { sig: afterSig, at: stamp, synced: false };
            }
            saveState();
            return;
        }

        const localAt = state.settings && !state.settings.synced ? state.settings.at : 0;
        if (localAt > remoteAt) return;

        if (settingsSignature(local, localTheme) !== remoteSig) {
            local.budget = remoteBudget;
            local.categories = remoteCats;
            if (hasRemoteAccounts) local.accounts = remoteAccounts;
            if (hasRemoteTransfers) local.transfers = remoteTransfers;
            app.applyData(local);
        }
        if (hasRemoteTheme && remoteTheme !== localTheme && typeof deps.applyTheme === 'function') {
            deps.applyTheme(remoteTheme);
        }
        state.settings = { sig: settingsSignature(app.getData(), typeof deps.getTheme === 'function' ? deps.getTheme() : ''), at: remoteAt, synced: true };
        saveState();
    }

    // ---------- Sending local changes to the cloud ----------
    function schedulePush(delay) {
        clearTimeout(pushTimer);
        pushTimer = setTimeout(push, delay === undefined ? pushDelay : delay);
    }

    function finishSynced() {
        lastSynced = now();
        emit(online() ? 'synced' : 'offline');
    }

    async function push() {
        if (!user || !ready || pushing) return;
        scan();

        const uid = user.uid;
        const jobs = [];
        Object.keys(state.meta).forEach(function (id) {
            if (!state.meta[id].synced) jobs.push({ kind: 'exp', id: id, at: state.meta[id].at });
        });
        Object.keys(state.tombs).forEach(function (id) {
            if (!state.tombs[id].synced) jobs.push({ kind: 'tomb', id: id, at: state.tombs[id].at });
        });
        const settingsJob = state.settings && !state.settings.synced ? { at: state.settings.at } : null;

        if (!jobs.length && !settingsJob) {
            finishSynced();
            return;
        }

        pushing = true;
        emit(online() ? 'syncing' : 'offline');
        let currentOperation = 'Unknown transaction';
        try {
            const data = app.getData();
            const byId = new Map(data.expenses.map(function (e) { return [String(e.id), e]; }));
            currentOperation = 'Expense write transaction';
            for (let i = 0; i < jobs.length; i += TX_SIZE) {
                const chunk = jobs.slice(i, i + TX_SIZE);

                await sdk.runTransaction(sdk.db, async function (tx) {
                    const refs = chunk.map(function (job) { return sdk.doc(sdk.db, 'users', uid, 'expenses', job.id); });
                    const snaps = await Promise.all(refs.map(function (ref) { return tx.get(ref); }));

                    chunk.forEach(function (job, k) {
                        job.skip = false;
                        const remote = snaps[k].exists() ? snaps[k].data() : null;
                        // The cloud already has a newer version: leave it. It reaches us through the listener.
                        if (remote && (Number(remote.editedAt) || 0) > job.at) return;

                        if (job.kind === 'exp') {
                            const e = byId.get(job.id);
                            if (!e) { job.skip = true; return; }
                            tx.set(refs[k], {
                                amount: e.amount, category: e.category, note: e.note, date: e.date,
                                accountId: e.accountId || 'account_default',
                                deleted: false, editedAt: job.at, syncedAt: sdk.serverTimestamp()
                            });
                        } else {
                            tx.set(refs[k], { deleted: true, editedAt: job.at, syncedAt: sdk.serverTimestamp() });
                        }
                    });
                });

                chunk.forEach(function (job) {
                    if (job.skip) return;
                    if (job.kind === 'exp') {
                        const m = state.meta[job.id];
                        if (m && m.at === job.at) m.synced = true;
                    } else {
                        const t = state.tombs[job.id];
                        if (t && t.at === job.at) delete state.tombs[job.id];
                    }
                });
                saveState();
            }
            currentOperation = 'Settings write transaction';
            if (settingsJob) {
                await sdk.runTransaction(sdk.db, async function (tx) {
                    const ref = sdk.doc(sdk.db, 'users', uid, 'settings', 'main');
                    const snap = await tx.get(ref);
                    const remote = snap.exists() ? snap.data() : null;
                    if (remote && (Number(remote.editedAt) || 0) > settingsJob.at) return;
                    const latest = app.getData();
                    tx.set(ref, {
                        budget: latest.budget, categories: latest.categories,
                        accounts: latest.accounts || [], transfers: latest.transfers || [],
                        theme: typeof deps.getTheme === 'function' ? deps.getTheme() : undefined,
                        editedAt: settingsJob.at, syncedAt: sdk.serverTimestamp()
                    });
                });
                if (state.settings && state.settings.at === settingsJob.at) state.settings.synced = true;
                saveState();
            }
        } catch (err) {
            pushing = false;
            handleError(err, currentOperation);
            schedulePush(RETRY_MS);
            return;
        }

        pushing = false;
        scan();
        if (hasUnsynced()) schedulePush(50);
        else finishSynced();
    }

    // ---------- Listening for changes from other devices ----------
    function stopListeners() {
        unsubs.forEach(function (fn) { try { fn(); } catch { /* ignore */ } });
        unsubs = [];
    }

    function maybeReady() {
        if (ready || !loaded.exp || !loaded.set) return;
        ready = true;
        push();
    }

    function startListeners(u) {
        const uid = u.uid;
        const expCol = sdk.collection(sdk.db, 'users', uid, 'expenses');
        // Only documents changed since the last time we looked, so a normal start reads almost nothing

        // Load the complete collection on initial connection.
        // This ensures older expenses are not missed during reconciliation.
        const q = expCol;

        unsubs.push(sdk.onSnapshot(q, function (snap) {
            if (!user || user.uid !== uid) return;
            const changes = [];

            // console.log('[Expense Sync] Firestore expense snapshot:', {
            //     cursor: state.cursor,
            //     documentCount: snap.size,
            //     documents: snap.docs.slice(0, 3).map(function (d) {
            //         const data = d.data();

            //         return {
            //             id: d.id,
            //             amount: data.amount,
            //             category: data.category,
            //             note: data.note,
            //             date: data.date,
            //             deleted: data.deleted,
            //             editedAt: data.editedAt,
            //             syncedAt: data.syncedAt
            //         };
            //     })
            // });

            let newest = state.cursor;

            // console.log('[Expense Sync] Initial document inspection:', {
            //     cursor: state.cursor,
            //     size: snap.size,
            //     firstThree: snap.docs.slice(0, 3).map(function (d) {
            //         return {
            //             id: d.id,
            //             data: d.data()
            //         };
            //     })
            // });

            snap.docChanges().forEach(function (ch) {
                if (ch.type === 'removed') return;
                const d = ch.doc;
                if (d.metadata && d.metadata.hasPendingWrites) return; // that is our own write, not sent yet
                const r = d.data();
                const ts = r.syncedAt && typeof r.syncedAt.toMillis === 'function' ? r.syncedAt.toMillis() : 0;
                if (ts > newest) newest = ts;
                changes.push({ id: d.id, r: r });
            });
            applyRemoteExpenses(changes);

            state.cursor = newest;
            saveState();

            // Cloud data has now been reconciled with local data.
            allowDeletionDetection = true;

            loaded.exp = true;
            maybeReady();
        }, (err) => handleError(err, 'Expense collection listener')));

        unsubs.push(sdk.onSnapshot(sdk.doc(sdk.db, 'users', uid, 'settings', 'main'), function (snap) {
            if (!user || user.uid !== uid) return;
            if (snap.metadata && snap.metadata.hasPendingWrites) return;
            if (snap.exists()) applyRemoteSettings(snap.data());
            loaded.set = true;
            maybeReady();
        }, (err) => handleError(err, 'Settings document listener')));
    }

    // ---------- Signing in and out ----------
    function handleUser(u) {
        stopListeners();
        clearTimeout(pushTimer);
        user = u || null;
        console.log('[Firebase Diagnostic]', {
            uid: user?.uid,
            email: user?.email,
            projectId: sdk.db?.app?.options?.projectId,
            databaseId: sdk.db?._databaseId?.database
        });
        ready = false;
        loaded = { exp: false, set: false };

        if (!user) {
            allowDeletionDetection = true;
            scan();
            emit('signed-out');
            return;
        }

        // Do not detect deletions until the cloud snapshot arrives.
        allowDeletionDetection = false;

        scan();
        if (state.uid !== user.uid) resetForNewUser(user.uid);
        emit('connecting');
        startListeners(user);
    }

    async function signIn() {
        try {
            await sdk.signInWithPopup(sdk.auth, new sdk.GoogleAuthProvider());
        } catch (err) {
            const code = err && err.code ? String(err.code) : '';
            if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
            if (code === 'auth/popup-blocked') {
                emit('signed-out', 'The sign-in pop-up was blocked. Allow pop-ups for this site and try again.');
            } else if (code === 'auth/unauthorized-domain') {
                emit('signed-out', 'This website is not allowed in Firebase yet. Add it under Authentication, Settings, Authorized domains.');
            } else {
                emit('signed-out', 'Sign-in failed' + (code ? ' (' + code + ')' : '') + '. Please try again.');
            }
        }
    }

    async function signOut() {
        try { await sdk.signOut(sdk.auth); } catch (err) { handleError(err); }
    }

    function localChanged() {
        scan();
        if (ready) schedulePush();
    }

    function syncNow() {
        if (!user) return;
        scan();
        if (ready) { clearTimeout(pushTimer); push(); } else emit('connecting');
    }

    function connectivityChanged() {
        if (!user) return;
        if (!online()) emit('offline');
        else syncNow();
    }

    function start() {
        if (started) return;

        started = true;

        app.onChange(function () {
            scan();
            if (ready) schedulePush();
        });

        scan();

        authUnsubscribe = sdk.onAuthStateChanged(
            sdk.auth,
            handleUser
        );
    }

    function stop() {
        if (!started) return;

        started = false;

        stopListeners();
        clearTimeout(pushTimer);

        if (authUnsubscribe) {
            authUnsubscribe();
            authUnsubscribe = null;
        }

        app.onChange(null);

        user = null;
        ready = false;
        loaded = { exp: false, set: false };
    }

    return {
        start: start,
        stop: stop,
        signIn: signIn,
        signOut: signOut,
        syncNow: syncNow,
        localChanged: localChanged,
        connectivityChanged: connectivityChanged,
        getState: function () { return state; }
    };
}