import { useEffect, useState } from 'react';
import { X, Lock, Loader2, Check, MessageCircle, Eye } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ContactRevealModalProps {
  target: { id: string; display_name: string };
  onUnlocked?: (phone: string) => void;
  onClose: () => void;
}

const PRICE = 2000;

export const maskPhone = (phone: string) =>
  phone.length >= 7 ? `${phone.slice(0, 4)} *** ${phone.slice(-4)}` : '***';

export default function ContactRevealModal({ target, onUnlocked, onClose }: ContactRevealModalProps) {
  const [stage, setStage] = useState<'pay' | 'busy' | 'done' | 'error'>('pay');
  const [phone, setPhone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const unlock = async () => {
    setStage('busy');
    const { data, error: err } = await supabase.rpc('unlock_contact', {
      p_target: target.id,
    });
    if (err || !data) {
      const raw = `${err?.code ?? ''} ${err?.message ?? ''}`;
      setError(
        raw.includes('contact_not_available')
          ? `${target.display_name} is not accepting contact requests right now.`
          : 'Payment could not be completed. Please try again.'
      );
      setStage('error');
      return;
    }
    setPhone(data);
    setStage('done');
    onUnlocked?.(data);
  };

  useEffect(() => {
    // If this contact was already paid for, show it straight away
    (async () => {
      const { data: paid } = await supabase
        .from('contact_payments')
        .select('id')
        .eq('seller_id', target.id)
        .limit(1)
        .maybeSingle();
      if (paid) unlock();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target.id]);

  const whatsappHref = phone
    ? `https://wa.me/234${phone.replace(/^0/, '')}`
    : '#';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 px-4 sm:pb-8" onClick={onClose}>
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {stage === 'done' && phone ? (
          <div className="text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-green-50 flex items-center justify-center">
              <Check className="w-7 h-7 text-green-500" />
            </div>
            <h2 className="mt-4 font-bold text-ink-900 text-lg">Contact unlocked</h2>
            <p className="text-sm text-ink-500 mt-1">{target.display_name}'s phone number</p>
            <p className="mt-4 text-2xl font-bold text-ink-900 tracking-wide">{phone}</p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 w-full bg-[#25D366] text-white font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2 hover:brightness-105 transition"
            >
              <MessageCircle className="w-5 h-5" /> Chat on WhatsApp
            </a>
            <button
              onClick={onClose}
              className="mt-2 w-full text-ink-500 text-sm font-medium py-3 hover:text-ink-700"
            >
              Close
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 rounded-2xl bg-brand-50 flex items-center justify-center">
                <Lock className="w-6 h-6 text-brand-600" />
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-ink-100 flex items-center justify-center text-ink-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2 className="mt-4 font-bold text-ink-900 text-lg">
              Unlock {target.display_name}'s contact
            </h2>
            <p className="text-sm text-ink-500 mt-1.5 leading-relaxed">
              Pay once to see the full phone number and chat on WhatsApp.
            </p>

            <div className="mt-4 bg-ink-50 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <Eye className="w-5 h-5 text-ink-500 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink-900">Phone contact</p>
                  <p className="text-xs text-ink-500 font-mono">0803 *** ****</p>
                </div>
              </div>
              <p className="font-bold text-brand-600 text-lg shrink-0">
                ₦{PRICE.toLocaleString()}
              </p>
            </div>

            {error && (
              <p className="text-red-600 text-sm mt-3 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <button
              onClick={unlock}
              disabled={stage === 'busy'}
              className="mt-5 w-full bg-gradient-to-r from-brand-500 to-brand-600 text-white font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-60 shadow-lg shadow-brand-500/25"
            >
              {stage === 'busy' && <Loader2 className="w-4 h-4 animate-spin" />}
              Pay ₦{PRICE.toLocaleString()} — Mock payment
            </button>
            <p className="text-center text-[11px] text-ink-400 mt-3">
              Demo checkout — no real money moves. Paid once, unlocked forever.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
