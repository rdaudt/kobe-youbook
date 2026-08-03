import Dexie, { type EntityTable } from 'dexie';

export interface LibraryEntry {
  videoId: string;
  title: string;
  channelName?: string;
  thumbnailUrl?: string;
  positionSeconds: number;
  status: 'in_progress' | 'finished';
  createdAt: string;
  updatedAt: string;
  seriesId?: string;
}

const db = new Dexie('youbook') as Dexie & {
  entries: EntityTable<LibraryEntry, 'videoId'>;
};

db.version(1).stores({
  entries: 'videoId, status, updatedAt',
});

export { db };

export interface UpsertInput {
  videoId: string;
  positionSeconds: number;
  title?: string;
  channelName?: string;
  thumbnailUrl?: string;
}

/**
 * Creates a new entry or updates the position (and any newly-available
 * metadata) of an existing one, keyed by videoId. Never duplicates.
 */
export async function upsertEntry(input: UpsertInput): Promise<void> {
  const now = new Date().toISOString();
  const existing = await db.entries.get(input.videoId);

  if (existing) {
    await db.entries.update(input.videoId, {
      positionSeconds: input.positionSeconds,
      updatedAt: now,
      ...(input.title ? { title: input.title } : {}),
      ...(input.channelName ? { channelName: input.channelName } : {}),
      ...(input.thumbnailUrl ? { thumbnailUrl: input.thumbnailUrl } : {}),
    });
    return;
  }

  await db.entries.add({
    videoId: input.videoId,
    title: input.title ?? input.videoId,
    channelName: input.channelName,
    thumbnailUrl: input.thumbnailUrl,
    positionSeconds: input.positionSeconds,
    status: 'in_progress',
    createdAt: now,
    updatedAt: now,
  });
}

export async function updateMetadata(
  videoId: string,
  metadata: { title?: string; channelName?: string; thumbnailUrl?: string },
): Promise<void> {
  await db.entries.update(videoId, metadata);
}

export function listInProgress() {
  return db.entries.where('status').equals('in_progress').reverse().sortBy('updatedAt');
}

export function listFinished() {
  return db.entries.where('status').equals('finished').reverse().sortBy('updatedAt');
}

export async function markFinished(videoId: string): Promise<void> {
  await db.entries.update(videoId, { status: 'finished', updatedAt: new Date().toISOString() });
}

export async function markInProgress(videoId: string): Promise<void> {
  await db.entries.update(videoId, { status: 'in_progress', updatedAt: new Date().toISOString() });
}

export async function deleteEntry(videoId: string): Promise<void> {
  await db.entries.delete(videoId);
}
