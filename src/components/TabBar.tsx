import { Heart, MessageCircle, ThumbsUp, User } from 'lucide-react';

export type Tab = 'discover' | 'matches' | 'messages' | 'profile';

interface TabBarProps {
  active: Tab;
  onChange: (tab: Tab) => void;
  badge?: number;
}

export default function TabBar({ active, onChange, badge = 0 }: TabBarProps) {
  const tabs: { id: Tab; label: string; icon: typeof Heart }[] = [
    { id: 'discover', label: 'Discover', icon: Heart },
    { id: 'matches', label: 'Matches', icon: ThumbsUp },
    { id: 'messages', label: 'Messages', icon: MessageCircle },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-ink-100 z-20">
      <div className="max-w-md mx-auto flex">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 transition-colors ${
                isActive ? 'text-brand-500' : 'text-ink-400 hover:text-ink-600'
              }`}
            >
              <span className="relative">
                <Icon className="w-5 h-5" fill={isActive ? 'currentColor' : 'none'} />
                {id === 'matches' && badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-brand-500 text-white text-[9px] font-bold min-w-[15px] h-[15px] rounded-full flex items-center justify-center px-1">
                    {badge > 9 ? '9+' : badge}
                  </span>
                )}
              </span>
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
