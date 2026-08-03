export interface VideoMetadata {
  title: string;
  channelName?: string;
  thumbnailUrl?: string;
}

/**
 * Fetches title/channel/thumbnail via YouTube's public oEmbed endpoint.
 * Never throws — returns null on any failure (network error, private/removed
 * video, offline) so callers can fall back gracefully. See PRD §4.1 / §7.
 */
export async function fetchMetadata(videoId: string): Promise<VideoMetadata | null> {
  const videoUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`;

  try {
    const response = await fetch(oembedUrl);
    if (!response.ok) return null;

    const data = await response.json();
    if (!data?.title) return null;

    return {
      title: data.title,
      channelName: data.author_name,
      thumbnailUrl: data.thumbnail_url,
    };
  } catch {
    return null;
  }
}
