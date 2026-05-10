const METERED_APP = import.meta.env.VITE_METERED_APP_NAME;
const METERED_KEY = import.meta.env.VITE_METERED_API_KEY;

const FALLBACK_ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
];

export const getIceServers = async () => {
  if (!METERED_APP || !METERED_KEY) {
    console.warn('Metered.ca credentials not set — using STUN only');
    return FALLBACK_ICE_SERVERS;
  }

  try {
    const res = await fetch(
      `https://${METERED_APP}.metered.live/api/v1/turn/credentials?apiKey=${METERED_KEY}`
    );
    if (!res.ok) throw new Error(`Metered API error: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Failed to fetch Metered ICE servers:', err.message);
    return FALLBACK_ICE_SERVERS;
  }
};