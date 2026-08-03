import { useState } from 'react';
import type { LibraryEntry } from '../db';
import { deleteEntry, markFinished, markInProgress } from '../db';
import { formatPosition } from '../lib/format';

function resumeUrl(entry: LibraryEntry): string {
  const base = `https://www.youtube.com/watch?v=${entry.videoId}`;
  return entry.positionSeconds > 0 ? `${base}&t=${entry.positionSeconds}s` : base;
}

export function LibraryRow({ entry }: { entry: LibraryEntry }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
      <a
        href={resumeUrl(entry)}
        className="flex items-center gap-3 flex-1 min-w-0"
      >
        <div className="w-20 h-14 shrink-0 rounded-md bg-slate-800 overflow-hidden flex items-center justify-center text-slate-500 text-xs">
          {entry.thumbnailUrl ? (
            <img
              src={entry.thumbnailUrl}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            '▶'
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-slate-100">{entry.title}</p>
          {entry.channelName && (
            <p className="truncate text-sm text-slate-400">{entry.channelName}</p>
          )}
          <p className="text-sm text-indigo-400 tabular-nums">
            {formatPosition(entry.positionSeconds)}
          </p>
        </div>
      </a>

      <div className="flex flex-col gap-1 shrink-0">
        {entry.status === 'in_progress' ? (
          <button
            onClick={() => markFinished(entry.videoId)}
            className="text-xs px-2 py-1 rounded bg-slate-800 text-slate-300 active:bg-slate-700"
          >
            Finish
          </button>
        ) : (
          <button
            onClick={() => markInProgress(entry.videoId)}
            className="text-xs px-2 py-1 rounded bg-slate-800 text-slate-300 active:bg-slate-700"
          >
            Resume
          </button>
        )}

        {confirmingDelete ? (
          <button
            onClick={() => deleteEntry(entry.videoId)}
            onBlur={() => setConfirmingDelete(false)}
            autoFocus
            className="text-xs px-2 py-1 rounded bg-red-600 text-white active:bg-red-700"
          >
            Confirm
          </button>
        ) : (
          <button
            onClick={() => setConfirmingDelete(true)}
            className="text-xs px-2 py-1 rounded bg-slate-800 text-slate-400 active:bg-slate-700"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
