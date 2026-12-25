import { Heart, ShieldCheck, Users, MapPin, MessageCircle, Sparkles } from 'lucide-react';

interface AgeGateProps {
  onConfirm: () => void;
}

export default function AgeGate({ onConfirm }: AgeGateProps) {
  return (
    <div className="min-h-screen bg-ink-950 flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-brand-600/30 blur-3xl" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-brand-500/20 blur-3xl" />

      <div className="relative w-full max-w-sm text-center">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-2xl shadow-brand-600/40 mb-6">
          <Heart className="w-10 h-10 text-white" fill="currentColor" />
        </div>

        <h1 className="text-4xl font-bold text-white tracking-tight leading-tight">
          MeetMe <span className="text-brand-400">Naija</span>
        </h1>
        <p className="mt-3 text-ink-300 text-base leading-relaxed">
          Where Nigerian singles meet, chat, and connect.
        </p>

        <div className="mt-8 grid grid-cols-3 gap-3 text-center">
          {[
            { icon: Users, label: 'Real singles' },
            { icon: MapPin, label: 'All 36 states' },
            { icon: MessageCircle, label: 'Private chat' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="bg-ink-900/80 border border-ink-800 rounded-2xl px-2 py-4">
              <Icon className="w-5 h-5 text-brand-400 mx-auto mb-2" />
              <p className="text-xs text-ink-300 font-medium">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-ink-900 border border-brand-600/40 rounded-2xl p-5 text-left">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-brand-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-white font-semibold text-sm">Adults only — 18+</p>
              <p className="text-ink-400 text-xs mt-1 leading-relaxed">
                This is a dating site for adults. By entering, you confirm that you are at
                least 18 years old. No explicit content is allowed —Profiles found
                violating our rules can be reported and removed.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={onConfirm}
          className="mt-6 w-full bg-gradient-to-r from-brand-500 to-brand-600 text-white font-semibold text-base py-4 rounded-2xl shadow-lg shadow-brand-600/30 active:scale-[0.98] hover:from-brand-400 hover:to-brand-500 transition-all flex items-center justify-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          I am 18 or older — Enter
        </button>

        <p className="mt-4 text-ink-500 text-xs">
          Meet responsibly. Never send money to people you meet online.
        </p>
      </div>
    </div>
  );
}
