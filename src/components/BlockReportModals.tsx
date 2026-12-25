import { useState } from 'react';
import { ShieldOff, Flag, Loader2, X, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/types';

interface BlockReportModalsProps {
  mode: 'block' | 'report' | null;
  other: Profile | null;
  onClose: () => void;
  onDone: () => void;
}

const REPORT_REASONS = [
  'Inappropriate photos or content',
  'Harassment or abuse',
  'Fake profile / catfish',
  'Asking for money',
  'Under 18',
  'Other',
];

export default function BlockReportModals({ mode, other, onClose, onDone }: BlockReportModalsProps) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!mode || !other) return null;

  const confirmBlock = async () => {
    if (!other) return;
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.from('blocks').insert({ blocked_id: other.id });
    setBusy(false);
    if (err) {
      setError('Could not block this member. Please try again.');
      return;
    }
    onDone();
  };

  const confirmReport = async () => {
    if (!other) return;
    setBusy(true);
    setError(null);
    const { error: err } = await supabase
      .from('reports')
      .insert({ reported_id: other.id, reason });
    setBusy(false);
    if (err) {
      setError('Could not submit the report. Please try again.');
      return;
    }
    onDone();
  };

  const isBlock = mode === 'block';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 px-4 pb-0 sm:pb-8" onClick={onClose}>
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center">
            {isBlock ? (
              <ShieldOff className="w-6 h-6 text-red-500" />
            ) : (
              <Flag className="w-6 h-6 text-red-500" />
            )}
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-ink-100 flex items-center justify-center text-ink-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        <h2 className="mt-4 font-bold text-ink-900 text-lg">
          {isBlock ? `Block ${other.display_name}?` : `Report ${other.display_name}?`}
        </h2>
        <p className="text-sm text-ink-500 mt-1.5 leading-relaxed">
          {isBlock
            ? 'They will no longer be able to message you or see your profile.'
            : 'Tell us what is going on and our team will review the profile.'}
        </p>

        {!isBlock && (
          <div className="mt-4 space-y-2">
            {REPORT_REASONS.map((r) => (
              <button
                key={r}
                onClick={() => setReason(r)}
                className={`w-full text-left text-sm px-4 py-3 rounded-xl border transition-colors flex items-center justify-between ${
                  reason === r
                    ? 'border-brand-400 bg-brand-50 text-ink-900 font-medium'
                    : 'border-ink-200 text-ink-600'
                }`}
              >
                {r}
                {reason === r && <Check className="w-4 h-4 text-brand-500" />}
              </button>
            ))}
          </div>
        )}

        {error && <p className="text-red-600 text-sm mt-3">{error}</p>}

        <button
          onClick={isBlock ? confirmBlock : confirmReport}
          disabled={busy}
          className={`mt-5 w-full text-white font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-60 ${
            isBlock ? 'bg-red-500 hover:bg-red-600' : 'bg-ink-900 hover:bg-ink-800'
          } transition-colors`}
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          {isBlock ? 'Block member' : 'Submit report'}
        </button>
        <button
          onClick={onClose}
          className="mt-2 w-full text-ink-500 text-sm font-medium py-3 hover:text-ink-700"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
