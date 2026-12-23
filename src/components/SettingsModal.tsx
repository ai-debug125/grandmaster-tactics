import React, { useRef, useState } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Check,
  HardDrive,
  Download,
  Copy,
  Upload,
  ClipboardPaste,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { BOARD_THEMES, type BoardTheme } from './ChessBoard';
import type { UserProgress } from '../lib/types';
import {
  downloadProgressBackup,
  exportProgressJson,
  parseAndSanitizeBackup,
} from '../lib/storage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: UserProgress;
  boardTheme: BoardTheme;
  onChangeBoardTheme: (theme: BoardTheme) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onTestSound: () => void;
  onImportProgress: (progress: UserProgress) => void;
  onResetProgress: () => void;
}

const THEME_KEYS: BoardTheme[] = ['walnut', 'emerald', 'slate', 'parchment'];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  progress,
  boardTheme,
  onChangeBoardTheme,
  soundEnabled,
  onToggleSound,
  onTestSound,
  onImportProgress,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedBackup, setCopiedBackup] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteInput, setPasteInput] = useState('');
  const [backupNotice, setBackupNotice] = useState<{
    kind: 'success' | 'error';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setConfirmReset(false);
    setShowPasteBox(false);
    setPasteInput('');
    setBackupNotice(null);
    setCopiedBackup(false);
    onClose();
  };

  const handleDownloadBackup = () => {
    downloadProgressBackup(progress);
    setBackupNotice({
      kind: 'success',
      message: 'Backup file downloaded. Keep it safe to restore your study history anytime.',
    });
  };

  const handleCopyBackup = async () => {
    const json = exportProgressJson(progress);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(json);
      } else {
        const helper = document.createElement('textarea');
        helper.value = json;
        helper.setAttribute('readonly', 'true');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      setCopiedBackup(true);
      setBackupNotice({
        kind: 'success',
        message: 'Backup JSON copied to your clipboard.',
      });
      window.setTimeout(() => setCopiedBackup(false), 2200);
    } catch {
      setBackupNotice({
        kind: 'error',
        message: 'Could not copy automatically. Use Download Backup (.json) instead.',
      });
    }
  };

  const applyImportedText = (rawText: string) => {
    const result = parseAndSanitizeBackup(rawText);
    if (!result.ok) {
      setBackupNotice({ kind: 'error', message: result.error });
      return;
    }

    onImportProgress(result.progress);
    setPasteInput('');
    setShowPasteBox(false);
    setBackupNotice({
      kind: 'success',
      message: `Progress restored — Rating ${result.progress.rating}, ${result.progress.solvedIds.length} solved ${
        result.progress.solvedIds.length === 1 ? 'puzzle' : 'puzzles'
      }.`,
    });
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset input value so selecting the same file again still triggers onChange
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      applyImportedText(text);
    } catch {
      setBackupNotice({
        kind: 'error',
        message: 'Unable to read the selected file. Please try another .json backup.',
      });
    }
  };

  const handleRestorePasted = () => {
    applyImportedText(pasteInput);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 animate-fade-up"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="study-card w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto border border-white/10">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b border-white/[0.08] bg-[#161b24]/95 backdrop-blur-md">
          <div>
            <h2 id="settings-title" className="font-serif-display text-lg font-semibold text-[#f5f2eb]">
              Study Settings
            </h2>
            <p className="text-xs text-[#a1a8b8]">Board appearance, audio feedback &amp; progress backup</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close settings"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-[#d5d8e0] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Board Theme Picker */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#a1a8b8] mb-3">
              Board Theme
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {THEME_KEYS.map((key) => {
                const t = BOARD_THEMES[key];
                const selected = boardTheme === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onChangeBoardTheme(key)}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all min-h-[64px] ${
                      selected
                        ? 'border-[#d4a259] bg-[#d4a259]/12 shadow-sm shadow-[#d4a259]/15'
                        : 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06]'
                    }`}
                  >
                    {/* Live 2x2 Mini Board Preview */}
                    <div
                      className="grid grid-cols-2 grid-rows-2 h-10 w-10 shrink-0 rounded-lg overflow-hidden ring-1 ring-black/40"
                      style={{ padding: '2px', backgroundColor: t.frame }}
                    >
                      <div style={{ backgroundColor: t.light }} />
                      <div style={{ backgroundColor: t.dark }} />
                      <div style={{ backgroundColor: t.dark }} />
                      <div style={{ backgroundColor: t.light }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-semibold text-[#f5f2eb] truncate">
                          {t.name}
                        </span>
                        {selected && <Check className="h-4 w-4 text-[#d4a259] shrink-0" />}
                      </div>
                      <span className="text-[11px] text-[#9aa2b3] line-clamp-1">{t.subtitle}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Audio Feedback */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#a1a8b8] mb-3">
              Audio Feedback
            </h3>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d4a259]/15 text-[#d4a259]">
                  {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5 text-[#858d9e]" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-[#f5f2eb]">Tactile Board Sounds</p>
                  <p className="text-xs text-[#9aa2b3]">Move clicks, captures, checks &amp; chimes</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onTestSound}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] hover:bg-white/[0.1] px-3 py-2 text-xs font-medium text-[#f5f2eb] min-h-[38px] transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#d4a259]" />
                  Test
                </button>
                <button
                  type="button"
                  onClick={onToggleSound}
                  role="switch"
                  aria-checked={soundEnabled}
                  className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors ${
                    soundEnabled ? 'bg-[#d4a259]' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-[#0f1218] shadow transition-transform ${
                      soundEnabled ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>

          {/* Progress Backup & Transfer */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#a1a8b8] mb-3">
              Progress Backup &amp; Transfer
            </h3>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 space-y-3.5">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#d4a259]/15 text-[#d4a259]">
                  <HardDrive className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#f5f2eb]">Saved on this device</p>
                  <p className="text-xs text-[#9aa2b3] mt-0.5 leading-relaxed">
                    Your rating, solved puzzles, and completed lessons are automatically saved on this device. Export a backup anytime to keep a copy or transfer to another device.
                  </p>
                </div>
              </div>

              {/* Compact Current Snapshot */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-code text-[#c4cad6]">
                <span className="rounded-md bg-white/[0.05] border border-white/[0.07] px-2 py-1">
                  Rating {progress.rating}
                </span>
                <span className="rounded-md bg-white/[0.05] border border-white/[0.07] px-2 py-1">
                  {progress.solvedIds.length} solved
                </span>
                <span className="rounded-md bg-white/[0.05] border border-white/[0.07] px-2 py-1">
                  {progress.completedTutorials.length} lessons
                </span>
              </div>

              {/* Export Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d4a259] hover:bg-[#e0b26d] text-[#0f1218] font-semibold text-xs px-3.5 py-2.5 min-h-[44px] transition-colors"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span>Download Backup (.json)</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyBackup()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] hover:bg-white/[0.11] text-[#f5f2eb] font-medium text-xs px-3.5 py-2.5 min-h-[44px] transition-colors"
                >
                  {copiedBackup ? (
                    <>
                      <Check className="h-4 w-4 shrink-0 text-[#34d399]" />
                      <span className="text-[#34d399]">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0 text-[#d4a259]" />
                      <span>Copy Backup JSON</span>
                    </>
                  )}
                </button>
              </div>

              {/* Import Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={(e) => void handleFileChange(e)}
                  className="sr-only"
                  aria-label="Import backup JSON file"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-[#f5f2eb] font-medium text-xs px-3.5 py-2.5 min-h-[44px] transition-colors"
                >
                  <Upload className="h-4 w-4 shrink-0 text-[#d4a259]" />
                  <span>Import Backup (.json file)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPasteBox((prev) => !prev);
                    setBackupNotice(null);
                  }}
                  aria-expanded={showPasteBox}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-[#f5f2eb] font-medium text-xs px-3.5 py-2.5 min-h-[44px] transition-colors"
                >
                  <ClipboardPaste className="h-4 w-4 shrink-0 text-[#a1a8b8]" />
                  <span>Paste Backup JSON</span>
                  {showPasteBox ? (
                    <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[#a1a8b8]" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#a1a8b8]" />
                  )}
                </button>
              </div>

              {/* Collapsible Paste Backup Box */}
              {showPasteBox && (
                <div className="rounded-xl border border-white/[0.08] bg-[#0f1218]/80 p-3 space-y-2.5">
                  <label htmlFor="paste-backup-textarea" className="block text-xs font-medium text-[#c4cad6]">
                    Paste exported backup JSON below
                  </label>
                  <textarea
                    id="paste-backup-textarea"
                    rows={4}
                    value={pasteInput}
                    onChange={(e) => setPasteInput(e.target.value)}
                    placeholder='{"version": 1, "progress": { ... }}'
                    className="w-full rounded-lg border border-white/10 bg-[#161b24] px-3 py-2 text-xs font-mono-code text-[#f5f2eb] placeholder:text-[#6f7788] focus:border-[#d4a259] focus:outline-none resize-y"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRestorePasted}
                      className="flex-1 rounded-lg bg-[#d4a259] hover:bg-[#e0b26d] text-[#0f1218] font-semibold text-xs py-2.5 min-h-[40px] transition-colors"
                    >
                      Restore Backup
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPasteBox(false);
                        setPasteInput('');
                      }}
                      className="rounded-lg bg-white/10 hover:bg-white/15 text-[#f5f2eb] font-medium text-xs px-4 py-2.5 min-h-[40px] transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Status / Error Feedback */}
              {backupNotice && (
                <p
                  role={backupNotice.kind === 'error' ? 'alert' : 'status'}
                  className={`text-xs rounded-lg px-3 py-2 border leading-relaxed ${
                    backupNotice.kind === 'success'
                      ? 'text-[#34d399] bg-[#34d399]/10 border-[#34d399]/25'
                      : 'text-[#fb7185] bg-[#fb7185]/10 border-[#fb7185]/25'
                  }`}
                >
                  {backupNotice.message}
                </p>
              )}
            </div>
          </section>

          {/* Reset Progress */}
          <section className="pt-2 border-t border-white/[0.08]">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#fb7185]/25 bg-[#fb7185]/8 hover:bg-[#fb7185]/15 text-[#fb7185] text-sm font-medium px-4 py-2.5 min-h-[44px] transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Study Progress
              </button>
            ) : (
              <div className="rounded-xl border border-[#fb7185]/35 bg-[#fb7185]/10 p-3.5 space-y-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-[#fb7185] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#f5f2eb] leading-relaxed">
                    This will clear your rating history, streaks, solved puzzles, and tutorial checkmarks. Are you sure?
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      handleClose();
                    }}
                    className="flex-1 rounded-lg bg-[#fb7185] hover:bg-[#f43f5e] text-[#0f1218] font-semibold text-xs py-2.5 min-h-[40px] transition-colors"
                  >
                    Yes, Reset All
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 rounded-lg bg-white/10 hover:bg-white/15 text-[#f5f2eb] font-medium text-xs py-2.5 min-h-[40px] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
