import { Upload, Download, FileJson, History, FileText } from 'lucide-react';
import { formatLastSynced, formatFileSize } from '../utils/profileUtils';

function BackupRestoreSection({
  user, fileInputRef, importLoading, importMessage, restoreMode, setRestoreMode,
  backupHistory, pdfMessage, onDownloadBackup, onFullPdfExport, onOpenPdfOptions,
  onImportClick, onImportFile
}) {
  return (
        <section className="profile-section">

          <div className="profile-section-heading">
            <h3>Cloud Backup Status</h3>
            <p>
              Monitor the status of your expense data synchronized with Firebase.
            </p>
          </div>

          {/* DOWNLOAD BACKUP */}

          <div className="profile-restore-card">

            <div className="profile-backup-heading">
              <div className="profile-backup-icon">
                <Download size={21} />
              </div>

              <div>
                <h3>Download Full Backup</h3>
                <p>
                  Save expenses, accounts, transfers, budget, categories and app settings
                  in a JSON file.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="profile-auth-button"
              onClick={onDownloadBackup}
            >
              <Download size={18} />
              Download JSON Backup
            </button>

          </div>

          {/* PDF REPORT EXPORT */}

          <div className="profile-restore-card">

            <div className="profile-backup-heading">
              <div className="profile-backup-icon">
                <FileText size={21} />
              </div>

              <div>
                <h3>Export PDF Report</h3>
                <p>
                  Generate a printable PDF report of your expenses.
                </p>
              </div>
            </div>

            <div className="profile-pdf-actions">
              <button
                type="button"
                className="profile-auth-button"
                onClick={onFullPdfExport}
              >
                <Download size={18} />
                Download Full PDF Report
              </button>

              <button
                type="button"
                className="profile-auth-button"
                onClick={onOpenPdfOptions}
              >
                <FileText size={18} />
                Custom Date Range Report
              </button>
            </div>

            {pdfMessage && (
              <p className="profile-success" role="status">
                {pdfMessage}
              </p>
            )}

          </div>

          {/* RESTORE BACKUP */}

          <div className="profile-restore-card">

            <div className="profile-backup-heading">
              <div className="profile-backup-icon">
                <Upload size={21} />
              </div>

              <div>
                <h3>Restore Backup</h3>
                <p>
                  Import a previously downloaded Expense Tracker JSON backup.
                </p>
              </div>
            </div>

            <div className="profile-restore-mode">

              <strong>Choose Restore Mode</strong>

              <label className="profile-restore-option">
                <input
                  type="radio"
                  name="restore-mode"
                  value="replace"
                  checked={restoreMode === 'replace'}
                  onChange={() => setRestoreMode('replace')}
                />

                <span>
                  <strong>Replace Existing Data</strong>
                  <small>
                    Replace expenses, accounts, transfers, budget and custom categories.
                  </small>
                </span>
              </label>

              <label className="profile-restore-option">
                <input
                  type="radio"
                  name="restore-mode"
                  value="merge"
                  checked={restoreMode === 'merge'}
                  onChange={() => setRestoreMode('merge')}
                />

                <span>
                  <strong>Merge with Existing Data</strong>
                  <small>
                    Add missing expenses, accounts, transfers and categories without removing existing records.
                  </small>
                </span>
              </label>

            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={onImportFile}
            />

            <button
              type="button"
              className="profile-auth-button"
              onClick={onImportClick}
              disabled={importLoading || Boolean(user)}
            >
              <Upload size={18} />

              {importLoading
                ? 'Reading Backup...'
                : 'Import JSON Backup'}
            </button>

            {user && (
              <p className="profile-restore-note">
                Sign out before importing your backup.
              </p>
            )}

          </div>

          {/* BACKUP HISTORY */}

          <div className="profile-restore-card">

            <div className="profile-backup-heading">
              <div className="profile-backup-icon">
                <History size={21} />
              </div>

              <div>
                <h3>Backup History</h3>
                <p>Your 10 most recent downloaded backups.</p>
              </div>
            </div>

            {backupHistory.length > 0 ? (
              <div className="profile-backup-history">

                {backupHistory.map((item) => (
                  <div
                    className="profile-backup-history-item"
                    key={item.id}
                  >
                    <FileJson size={20} />

                    <div>
                      <strong>{item.filename}</strong>

                      <small>
                        {formatLastSynced(item.date)}
                      </small>
                    </div>

                    <span>
                      {formatFileSize(item.size)}
                    </span>
                  </div>
                ))}

              </div>
            ) : (
              <p className="profile-restore-note">
                No backups downloaded yet.
              </p>
            )}

          </div>

          {importMessage && (
            <p className="profile-success" role="status">
              {importMessage}
            </p>
          )}

        </section>

  );
}

export default BackupRestoreSection;
