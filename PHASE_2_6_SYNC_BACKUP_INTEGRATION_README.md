# Phase 2.6 — Cloud Sync & Backup Integration

## Included
- Firebase sync now includes account and transfer records in the existing `users/{uid}/settings/main` document.
- Expense sync now preserves each expense's `accountId` across devices.
- First-time device reconciliation merges account and transfer records by ID instead of replacing local records with an older cloud snapshot.
- Existing cloud settings documents that do not yet contain `accounts` or `transfers` remain compatible; missing fields do not clear local data.
- Later cloud snapshots replace the local account/transfer snapshots, so archived accounts and deleted transfers are reflected across devices.
- JSON backups are now version 2 and include accounts and transfers.
- Restore supports both old version 1 backups and version 2 backups. A version 1 restore creates the default Primary Account and an empty transfer list.
- Replace and merge restore modes include accounts and transfers.

## Firestore layout
No new collection or Firebase SDK method is required. Account and transfer arrays are stored alongside budget and categories in the existing settings document. Existing Firestore access rules for the user's settings document should therefore continue to apply.

## Important
The settings document now contains the full account and transfer arrays. This is appropriate for normal personal Expense Tracker usage, but Firestore documents have a size limit. If the app later stores a very large transfer history, move transfers to their own Firestore collection.

## Local validation
Run:
```bash
npm run lint
npm run build
```

Then test:
1. Sign in and create/edit an account and a transfer.
2. Sign in on a second device/browser using the same account and confirm accounts/transfers appear.
3. Change an expense's `Paid from` account and confirm the account assignment syncs.
4. Archive an account or delete a transfer on one device and confirm the change appears on the other.
5. Download a JSON backup and confirm it contains `accounts` and `transfers`.
6. Restore a version 2 backup in both Replace and Merge modes.
7. Restore a version 1 backup (one without `accounts`/`transfers`) and confirm the Primary Account is present and transfer history is empty.

Cloud sync continues to use the existing Firebase authentication and Firestore configuration.
