export interface ParsedYoutubeLink {
  videoId: string;
  positionSeconds: number;
}

export interface ParseError {
  error: string;
}

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
]);

const YOUTU_BE_HOSTS = new Set(['youtu.be', 'www.youtu.be']);

/**
 * Parses a `t=` timestamp value in either plain-seconds form ("95", "95s")
 * or compound form ("1h2m5s"). Returns 0 for anything it can't confidently
 * parse rather than failing the whole entry over a malformed timestamp.
 */
function parseTimestampParam(raw: string): number {
  if (/^\d+$/.test(raw)) {
    return parseInt(raw, 10);
  }

  const match = raw.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (!match) return 0;

  const [, h, m, s] = match;
  if (!h && !m && !s) return 0;

  return (Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0);
}

function extractVideoId(url: URL): string | null {
  const host = url.hostname.toLowerCase();

  if (YOUTU_BE_HOSTS.has(host)) {
    const id = url.pathname.split('/').filter(Boolean)[0];
    return id || null;
  }

  if (YOUTUBE_HOSTS.has(host)) {
    if (url.pathname === '/watch') {
      return url.searchParams.get('v');
    }
    if (url.pathname.startsWith('/shorts/')) {
      return url.pathname.split('/').filter(Boolean)[1] || null;
    }
    return null;
  }

  return null;
}

/**
 * Parses a pasted YouTube URL into a video ID and an optional saved
 * position (in seconds). Pure function, no side effects — see PRD §6.
 */
export function parseYoutubeUrl(input: string): ParsedYoutubeLink | ParseError {
  const trimmed = input.trim();
  if (!trimmed) {
    return { error: 'Paste a YouTube link to add it.' };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    try {
      url = new URL(`https://${trimmed}`);
    } catch {
      return { error: "That doesn't look like a valid URL." };
    }
  }

  const videoId = extractVideoId(url);
  if (!videoId) {
    return { error: "That doesn't look like a YouTube video link." };
  }

  const t = url.searchParams.get('t');
  const positionSeconds = t ? parseTimestampParam(t) : 0;

  return { videoId, positionSeconds };
}

export function isParseError(result: ParsedYoutubeLink | ParseError): result is ParseError {
  return 'error' in result;
}
