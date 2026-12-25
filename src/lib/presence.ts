export const isOnline = (p: { last_seen: string | null }) => {
  if (!p.last_seen) return false;
  return Date.now() - new Date(p.last_seen).getTime() < 15 * 60 * 1000;
};

export const isBoosted = (p: { boosted_until: string | null }) => {
  if (!p.boosted_until) return false;
  return new Date(p.boosted_until).getTime() > Date.now();
};

export const lastSeenLabel = (p: { last_seen: string | null }) => {
  if (!p.last_seen) return 'Offline';
  const mins = Math.floor((Date.now() - new Date(p.last_seen).getTime()) / 60000);
  if (mins < 1) return 'Active now';
  if (mins < 60) return `Last seen ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Last seen ${hrs}h ago`;
  return `Last seen ${Math.floor(hrs / 24)}d ago`;
};
