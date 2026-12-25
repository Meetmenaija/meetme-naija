import { useEffect, useState } from 'react';
import { X, Coins, Loader2, Check, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/types';

interface BuyCoinsModalProps {
  myProfile: Profile;
  onClose: () => void;
  onPurchased: (newBalance: number) => void;
}

export interface CoinPackage {
  coins: number;
  naira: number;
}

export default function BuyCoinsModal({ myProfile, onClose, onPurchased }: BuyCoinsModalProps) {
  const [buying, setBuying] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [purchased, setPurchased] = useState<{ coins: number; balance: number } | null>(null);

  const packages =
    myProfile.gender === 'female'
      ? [
          { coins: 200, naira: 1000 },
          { coins: 600, naira: 2500 },
          { coins: 2000, naira: 7000 },
        ]
      : [
          { coins: 100, naira: 1000 },
          { coins: 300, naira: 2500 },
          { coins: 1000, naira: 7000 },
        ];

  const buy = async (coins: number) => {
    setBuying(coins);
    setError(null);
    const { data, error: err } = await supabase.rpc('buy_coins', { p_coins: coins });
    if (err || typeof data !== 'number') {
      setError('Purchase could not be completed. Please try again.');
      setBuying(null);
      return;
    }
    setBuying(null);
    setPurchased({ coins, balance: data });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 px-4 sm:pb-8" onClick={onClose}>
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-sm p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {purchased ? (
          <div className="text-center py-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-green-50 flex items-center justify-center">
              <Check className="w-7 h-7 text-green-500" />
            </div>
            <h2 className="mt-4 font-bold text-ink-900 text-lg">Payment successful</h2>
            <div className="mt-3 inline-flex items-center gap-2 bg-brand-50 border border-brand-100 rounded-full px-4 py-2">
              <Coins className="w-4 h-4 text-brand-600" />
              <span className="font-bold text-brand-600">
                +{purchased.coins.toLocaleString()} coins
              </span>
            </div>
            <p className="text-sm text-ink-500 mt-3">
              New balance: <span className="font-bold text-ink-900">{purchased.balance.toLocaleString()} coins</span>
            </p>
            <button
              onClick={() => onPurchased(purchased.balance)}
              className="mt-5 w-full bg-gradient-to-r from-brand-500 to-brand-600 text-white font-semibold py-3.5 rounded-2xl"
            >
              Start chatting
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 rounded-2xl bg-brand-50 flex items-center justify-center">
                <Coins className="w-6 h-6 text-brand-600" />
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-ink-100 flex items-center justify-center text-ink-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2 className="mt-4 font-bold text-ink-900 text-lg">Buy Coins</h2>
            <p className="text-sm text-ink-500 mt-1.5">
              Balance: <span className="font-bold text-ink-900">{myProfile.coin_balance} coins</span> · 10 coins per message
            </p>

            <div className="mt-4 space-y-3">
              {packages.map((pkg) => (
                <button
                  key={pkg.coins}
                  onClick={() => buy(pkg.coins)}
                  disabled={buying !== null}
                  className="w-full flex items-center justify-between border-2 border-ink-100 hover:border-brand-400 rounded-2xl p-4 transition-colors disabled:opacity-60"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-brand-500" />
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-ink-900">{pkg.coins.toLocaleString()} coins</p>
                      <p className="text-xs text-ink-500">
                        ≈ {Math.floor(pkg.coins / 10).toLocaleString()} messages
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {buying === pkg.coins ? (
                      <Loader2 className="w-5 h-5 text-brand-500 animate-spin" />
                    ) : (
                      <span className="font-bold text-brand-600">
                        ₦{pkg.naira.toLocaleString()}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {error && (
              <p className="text-red-600 text-sm mt-3 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <p className="text-center text-[11px] text-ink-400 mt-4">
              Demo checkout — no real money moves.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
