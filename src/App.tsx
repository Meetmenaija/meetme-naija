import { useCallback, useEffect, useRef, useState } from 'react';
import { AuthProvider, useAuth } from './lib/auth';
import { supabase } from './lib/supabase';
import type { Profile } from './lib/types';
import AgeGate from './screens/AgeGate';
import Landing from './screens/Landing';
import Auth from './screens/Auth';
import CreateProfile from './screens/CreateProfile';
import Discover from './screens/Discover';
import Matches from './screens/Matches';
import Messages from './screens/Messages';
import Chat from './screens/Chat';
import MyProfile from './screens/MyProfile';
import TabBar, { type Tab } from './components/TabBar';
import BlockReportModals from './components/BlockReportModals';
import ContactRevealModal from './components/ContactRevealModal';
import BuyCoinsModal from './components/BuyCoinsModal';

type Stage = 'age-gate' | 'landing' | 'auth' | 'tab';

const getReferralCode = () => {
  const ref = new URLSearchParams(window.location.search).get('ref');
  if (ref) localStorage.setItem('mmn_ref', ref.toUpperCase());
  return localStorage.getItem('mmn_ref');
};

function Shell() {
  const { session, profile, loading, authError, refreshProfile } = useAuth();
  const [stage, setStage] = useState<Stage>(() =>
    localStorage.getItem('mmn_age_ok') === '1' ? 'landing' : 'age-gate'
  );
  const [tab, setTab] = useState<Tab>('discover');
  const [chatOther, setChatOther] = useState<Profile | null>(null);
  const [modal, setModal] = useState<{ mode: 'block' | 'report'; other: Profile } | null>(null);
  const [contactTarget, setContactTarget] = useState<Profile | null>(null);
  const [showBuyCoins, setShowBuyCoins] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [blockedIds, setBlockedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    getReferralCode();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const referralClaimed = useRef(false);
  useEffect(() => {
    if (!profile || referralClaimed.current) return;
    referralClaimed.current = true;
    const code = localStorage.getItem('mmn_ref');
    if (!code) return;
    localStorage.removeItem('mmn_ref');
    (async () => {
      const { data } = await supabase.rpc('apply_referral', { p_code: code });
      if (typeof data === 'number' && data > 0) {
        showToast(`Invite accepted — ${data} free coins added!`);
        refreshProfile();
      }
    })();
  }, [profile, refreshProfile]);

  const loadBlocks = useCallback(async () => {
    if (!profile) return;
    const { data } = await supabase
      .from('blocks')
      .select('blocked_id')
      .eq('blocker_id', profile.id);
    if (data) setBlockedIds(new Set(data.map((b) => b.blocked_id)));
  }, [profile]);

  useEffect(() => {
    loadBlocks();
  }, [loadBlocks]);

  const confirmAge = () => {
    localStorage.setItem('mmn_age_ok', '1');
    setStage('landing');
  };

  if (stage === 'age-gate') return <AgeGate onConfirm={confirmAge} />;

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 animate-pulse" />
      </div>
    );
  }

  if (authError && !session) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6 text-center">
        <p className="text-red-600 font-semibold">Connection problem</p>
        <p className="text-ink-500 text-sm mt-2 max-w-xs">{authError}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-6 bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold px-6 py-3 rounded-2xl"
        >
          Try again
        </button>
      </div>
    );
  }

  if (stage === 'landing') {
    return (
      <Landing
        onGetStarted={() => setStage('auth')}
        onSignIn={() => setStage('auth')}
      />
    );
  }

  if (stage === 'auth' || !session) {
    return (
      <Auth
        onBack={() => setStage('landing')}
        onDone={() => {
          refreshProfile();
          setStage('tab');
        }}
      />
    );
  }

  if (!profile) {
    return <CreateProfile onDone={() => setStage('tab')} />;
  }

  const openChat = (other: Profile) => {
    setChatOther(other);
  };

  const afterBlock = () => {
    setBlockedIds((prev) => new Set([...prev, modal!.other.id]));
    setModal(null);
    setChatOther(null);
    showToast(`${modal!.other.display_name} was blocked`);
  };

  const afterReport = () => {
    setModal(null);
    showToast('Report submitted — thank you');
  };

  if (chatOther) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-white">
        <Chat
          myProfile={profile}
          other={chatOther}
          onBack={() => setChatOther(null)}
          onBlock={(other) => setModal({ mode: 'block', other })}
          onReport={(other) => setModal({ mode: 'report', other })}
          onBalanceChange={refreshProfile}
        />
        <BlockReportModals
          mode={modal?.mode ?? null}
          other={modal?.other ?? null}
          onClose={() => setModal(null)}
          onDone={modal?.mode === 'block' ? afterBlock : afterReport}
        />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-ink-50">
      <div className="pb-20">
        {tab === 'discover' && (
          <Discover myProfile={profile} blockedIds={blockedIds} onReport={(other) => setModal({ mode: 'report', other })} onBlock={(other) => setModal({ mode: 'block', other })} onViewContact={setContactTarget} />
        )}
        {tab === 'matches' && <Matches myProfile={profile} onOpenChat={openChat} />}
        {tab === 'messages' && <Messages myProfile={profile} blockedIds={blockedIds} onOpenChat={openChat} />}
        {tab === 'profile' && <MyProfile profile={profile} onUpdate={refreshProfile} onBuyCoins={() => setShowBuyCoins(true)} />}
      </div>

      <TabBar active={tab} onChange={setTab} />

      <BlockReportModals
        mode={modal?.mode ?? null}
        other={modal?.other ?? null}
        onClose={() => setModal(null)}
        onDone={modal?.mode === 'block' ? afterBlock : afterReport}
      />

      {contactTarget && (
        <ContactRevealModal
          target={{ id: contactTarget.id, display_name: contactTarget.display_name }}
          onClose={() => setContactTarget(null)}
        />
      )}

      {showBuyCoins && (
        <BuyCoinsModal
          myProfile={profile}
          onClose={() => setShowBuyCoins(false)}
          onPurchased={() => {
            setShowBuyCoins(false);
            refreshProfile();
          }}
        />
      )}

      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-ink-900 text-white text-sm px-4 py-2.5 rounded-full shadow-lg z-50 whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
