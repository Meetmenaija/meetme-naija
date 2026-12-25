import { Heart, ShieldCheck, MapPin, MessageCircle, Search } from 'lucide-react';

interface LandingProps {
  onGetStarted: () => void;
  onSignIn: () => void;
}

export default function Landing({ onGetStarted, onSignIn }: LandingProps) {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" fill="currentColor" />
          </div>
          <span className="font-bold text-ink-900 text-lg">
            MeetMe <span className="text-brand-500">Naija</span>
          </span>
        </div>
        <button
          onClick={onSignIn}
          className="text-brand-600 font-semibold text-sm px-4 py-2 rounded-full hover:bg-brand-50 transition-colors"
        >
          Sign in
        </button>
      </header>

      <main className="flex-1 px-5 pt-10 pb-8 max-w-md mx-auto w-full">
        <span className="inline-flex items-center gap-1.5 bg-brand-50 text-brand-600 text-xs font-semibold px-3 py-1.5 rounded-full">
          <MapPin className="w-3.5 h-3.5" />
          For Nigerians, by Nigerians
        </span>

        <h1 className="mt-4 text-4xl font-bold text-ink-900 leading-tight tracking-tight">
          Find your <span className="text-brand-500">perfect match</span> right here in Naija.
        </h1>
        <p className="mt-4 text-ink-500 leading-relaxed">
          Meet real singles near you. Like who catches your eye, match, and start a private
          chat — all in one safe place.
        </p>

        <div className="mt-8 space-y-3">
          {[
            { icon: Search, title: 'Discover', desc: 'Browse singles filtered by gender, age and state.' },
            { icon: MessageCircle, title: 'Match & Chat', desc: 'Mutual likes unlock a private conversation.' },
            { icon: ShieldCheck, title: 'Stay safe', desc: 'Block or report anyone, any time.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-4 bg-ink-50 rounded-2xl p-4">
              <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-brand-600" />
              </div>
              <div>
                <p className="font-semibold text-ink-900 text-sm">{title}</p>
                <p className="text-ink-500 text-xs mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer className="px-5 pb-8 max-w-md mx-auto w-full">
        <button
          onClick={onGetStarted}
          className="w-full bg-gradient-to-r from-brand-500 to-brand-600 text-white font-semibold py-4 rounded-2xl shadow-lg shadow-brand-500/25 active:scale-[0.98] transition-transform"
        >
          Create your free profile
        </button>
        <p className="text-center text-ink-400 text-xs mt-4">
          18+ only. No explicit content allowed.
        </p>
      </footer>
    </div>
  );
}
