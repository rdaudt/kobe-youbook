import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { listFinished, listInProgress } from '../db';
import { LibraryRow } from './LibraryRow';

export function LibraryList() {
  const [showFinished, setShowFinished] = useState(false);
  const inProgress = useLiveQuery(listInProgress, [], []);
  const finished = useLiveQuery(listFinished, [], []);

  const isEmpty = inProgress?.length === 0 && (finished?.length ?? 0) === 0;

  return (
    <div>
      {isEmpty && (
        <p className="px-4 py-10 text-center text-slate-500">
          Your library is empty. Paste a YouTube link above to get started.
        </p>
      )}

      {inProgress?.map((entry) => (
        <LibraryRow key={entry.videoId} entry={entry} />
      ))}

      {finished && finished.length > 0 && (
        <div>
          <button
            onClick={() => setShowFinished((v) => !v)}
            className="w-full text-left px-4 py-3 text-sm font-medium text-slate-400 border-b border-slate-800 bg-slate-900/50"
          >
            {showFinished ? '▾' : '▸'} Finished ({finished.length})
          </button>
          {showFinished &&
            finished.map((entry) => <LibraryRow key={entry.videoId} entry={entry} />)}
        </div>
      )}
    </div>
  );
}
