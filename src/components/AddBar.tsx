import { useState } from 'react';
import { isParseError, parseYoutubeUrl } from '../lib/parseYoutubeUrl';
import { fetchMetadata } from '../lib/oembed';
import { updateMetadata, upsertEntry } from '../db';

export function AddBar() {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleAdd() {
    const result = parseYoutubeUrl(value);
    if (isParseError(result)) {
      setError(result.error);
      return;
    }

    setError(null);
    setSaving(true);
    const { videoId, positionSeconds } = result;

    try {
      await upsertEntry({ videoId, positionSeconds });
      setValue('');

      // Fill in title/channel/thumbnail in the background — never blocks the add.
      fetchMetadata(videoId).then((metadata) => {
        if (metadata) {
          updateMetadata(videoId, metadata);
        }
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="sticky top-0 z-10 bg-slate-950/95 backdrop-blur px-4 pt-4 pb-3 border-b border-slate-800">
      <div className="flex gap-2">
        <input
          type="url"
          inputMode="url"
          placeholder="Paste a YouTube link…"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAdd();
          }}
          className="flex-1 min-w-0 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          onClick={handleAdd}
          disabled={saving || !value.trim()}
          className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white disabled:opacity-40 active:bg-indigo-700"
        >
          Add
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  );
}
