import { describe, expect, it } from 'vitest';
import { isParseError, parseYoutubeUrl } from './parseYoutubeUrl';

describe('parseYoutubeUrl', () => {
  it('parses a plain watch URL with no timestamp', () => {
    const result = parseYoutubeUrl('https://www.youtube.com/watch?v=abc123XYZ_9');
    expect(result).toEqual({ videoId: 'abc123XYZ_9', positionSeconds: 0 });
  });

  it('parses a youtu.be short URL with no timestamp', () => {
    const result = parseYoutubeUrl('https://youtu.be/abc123XYZ_9');
    expect(result).toEqual({ videoId: 'abc123XYZ_9', positionSeconds: 0 });
  });

  it('parses &t=95 (plain seconds)', () => {
    const result = parseYoutubeUrl('https://www.youtube.com/watch?v=abc123XYZ_9&t=95');
    expect(result).toEqual({ videoId: 'abc123XYZ_9', positionSeconds: 95 });
  });

  it('parses &t=95s', () => {
    const result = parseYoutubeUrl('https://www.youtube.com/watch?v=abc123XYZ_9&t=95s');
    expect(result).toEqual({ videoId: 'abc123XYZ_9', positionSeconds: 95 });
  });

  it('parses &t=1h2m5s compound timestamp', () => {
    const result = parseYoutubeUrl('https://www.youtube.com/watch?v=abc123XYZ_9&t=1h2m5s');
    expect(result).toEqual({ videoId: 'abc123XYZ_9', positionSeconds: 3600 + 120 + 5 });
  });

  it('parses partial compound timestamps like 2m5s', () => {
    const result = parseYoutubeUrl('https://www.youtube.com/watch?v=abc123XYZ_9&t=2m5s');
    expect(result).toEqual({ videoId: 'abc123XYZ_9', positionSeconds: 125 });
  });

  it('parses ?t=... as the only query param on a youtu.be link', () => {
    const result = parseYoutubeUrl('https://youtu.be/abc123XYZ_9?t=95');
    expect(result).toEqual({ videoId: 'abc123XYZ_9', positionSeconds: 95 });
  });

  it('ignores extra query params like si= and feature=', () => {
    const result = parseYoutubeUrl(
      'https://www.youtube.com/watch?v=abc123XYZ_9&si=abcdef&feature=share&t=42s',
    );
    expect(result).toEqual({ videoId: 'abc123XYZ_9', positionSeconds: 42 });
  });

  it('ignores extra params on youtu.be links too', () => {
    const result = parseYoutubeUrl('https://youtu.be/abc123XYZ_9?si=abcdef&t=10s');
    expect(result).toEqual({ videoId: 'abc123XYZ_9', positionSeconds: 10 });
  });

  it('defaults positionSeconds to 0 when no timestamp is present', () => {
    const result = parseYoutubeUrl('https://www.youtube.com/watch?v=abc123XYZ_9&si=abcdef');
    expect(result).toEqual({ videoId: 'abc123XYZ_9', positionSeconds: 0 });
  });

  it('trims surrounding whitespace', () => {
    const result = parseYoutubeUrl('  https://youtu.be/abc123XYZ_9  ');
    expect(result).toEqual({ videoId: 'abc123XYZ_9', positionSeconds: 0 });
  });

  it('returns an error for an empty string', () => {
    const result = parseYoutubeUrl('');
    expect(isParseError(result)).toBe(true);
  });

  it('returns an error for a non-YouTube URL', () => {
    const result = parseYoutubeUrl('https://example.com/watch?v=abc123XYZ_9');
    expect(isParseError(result)).toBe(true);
  });

  it('returns an error for garbage input', () => {
    const result = parseYoutubeUrl('not a url at all');
    expect(isParseError(result)).toBe(true);
  });

  it('returns an error for a youtube.com URL missing the v param', () => {
    const result = parseYoutubeUrl('https://www.youtube.com/watch');
    expect(isParseError(result)).toBe(true);
  });
});
