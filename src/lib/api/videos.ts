import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { mockDelay } from './_mock/delay';
import { makeMockCollection, MOCK_KEYS } from './_mock/collection';
import { seedVideos } from './_mock/seed';
import type { VideoRow } from '../../types/database';
import type { ReelVideo } from '../../data/videos';

const mock = makeMockCollection<VideoRow>(MOCK_KEYS.videos, seedVideos);

function toUI(row: VideoRow): ReelVideo {
  return {
    title: row.title,
    poster: row.poster_path ?? '',
    src: row.video_url && row.video_url !== 'about:blank'
      ? row.video_url
      : row.video_path ?? null,
  };
}

export async function listReel(): Promise<ReelVideo[]> {
  if (DATA_SOURCE === 'mock') {
    await mockDelay();
    // En la landing queremos las 3 tarjetas siempre; muestra el poster
    // aunque el mp4 no exista todavia (src queda en null).
    return mock.list()
      .sort((a, b) => a.sort_order - b.sort_order)
      .slice(0, 3)
      .map(toUI);
  }
  const sb = getSupabase();
  const { data, error } = await sb
    .from('videos').select('*').order('sort_order').limit(3);
  if (error) throw new Error(error.message);
  return (data as VideoRow[]).map(toUI);
}

export const adminVideos = {
  list: () => mock.list(),
  getById: (id: string) => mock.getById(id),
  create: (row: Omit<VideoRow, 'id'>) => mock.create(row),
  update: (id: string, patch: Partial<VideoRow>) => mock.update(id, patch),
  remove: (id: string) => mock.remove(id),
  reorder: (ids: string[]) => mock.reorder(ids),
  setPublished: (id: string, p: boolean) => mock.setPublished(id, p),
};
