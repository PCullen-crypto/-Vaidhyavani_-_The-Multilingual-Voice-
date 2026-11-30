import { useEffect, useState } from 'react';
import { ChevronDown, Lock, Play, ShieldCheck, Trash2 } from 'lucide-react';
import { getLocalizedStrings } from '../data/languages';
import type {
  IndianLanguage,
  SavedHealthRecord,
  SavedRecordType,
} from '../types/healthcare';
import {
  deleteSavedHealthRecord,
  getSavedHealthRecords,
  purgeAllHealthRecords,
} from '../utils/offlineHealthStore';

interface OfflineSavedRecordsPanelProps<T = unknown> {
  type: SavedRecordType;
  language: IndianLanguage;
  onLoadRecord: (record: SavedHealthRecord<T>) => void;
  refreshTrigger: number;
  activeRecordId?: string | null;
  onPurgedAll?: () => void;
}

export function OfflineSavedRecordsPanel<T = unknown>({
  type,
  language,
  onLoadRecord,
  refreshTrigger,
  activeRecordId,
  onPurgedAll,
}: OfflineSavedRecordsPanelProps<T>) {
  const strings = getLocalizedStrings(language.code);
  const sp = strings.savePrompt;
  const [records, setRecords] = useState<SavedHealthRecord<T>[]>([]);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let mounted = true;
    void getSavedHealthRecords<T>(type).then((items) => {
      if (mounted) setRecords(items);
    });
    return () => {
      mounted = false;
    };
  }, [type, refreshTrigger]);

  if (records.length === 0) return null;

  const handleDelete = async (id: string) => {
    await deleteSavedHealthRecord(id);
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const handlePurgeAll = async () => {
    await purgeAllHealthRecords();
    setRecords([]);
    onPurgedAll?.();
  };

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div
      dir={language.rtl ? 'rtl' : 'ltr'}
      className="rounded-2xl border border-emerald-300/40 bg-black/25 p-4 sm:p-5 text-white shadow-sm"
    >
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
        className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-300/35 bg-emerald-500/20 text-emerald-200 shrink-0">
            <Lock className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display text-sm font-bold text-white">
                {sp.recordTitles[type]} ({records.length})
              </h4>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                {sp.encryptedBadge}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-teal-100/80">
              {sp.replayNotice} ({language.nativeName})
            </p>
          </div>
        </div>

        <ChevronDown
          className={`h-5 w-5 text-teal-200 shrink-0 transition-transform ${
            expanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {expanded && (
        <div className="mt-4 border-t border-white/15 pt-3">
          <div className="mb-3 flex justify-end">
            <button
              type="button"
              onClick={() => void handlePurgeAll()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-red-300/40 bg-red-950/45 px-3 py-1.5 text-xs font-semibold text-red-100 transition hover:bg-red-900/55"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{sp.purgeAllButton}</span>
            </button>
          </div>

          <div className="divide-y divide-white/15">
            {records.map((rec) => {
              const isCurrent = activeRecordId === rec.id;
              return (
                <div
                  key={rec.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 w-full sm:w-auto sm:flex-1">
                    <p className="text-sm font-bold text-white">{rec.title}</p>
                    <p className="mt-0.5 text-xs text-teal-100/80 line-clamp-1">
                      {rec.subtitle}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-amber-200/90 tabular-nums">
                      {formatDate(rec.createdAt)}
                      {rec.detectedConditions.length > 0
                        ? ` · ${rec.detectedConditions.join(', ')}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onLoadRecord(rec)}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                        isCurrent
                          ? 'border-white/75 bg-white/28 text-white'
                          : 'border-white/35 bg-white/18 text-white hover:bg-white/28'
                      }`}
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>{isCurrent ? sp.loadedButton : sp.loadReplayButton}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(rec.id)}
                      aria-label={`Delete saved record ${rec.title}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/25 text-white/70 transition hover:border-red-300/40 hover:text-red-200"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
