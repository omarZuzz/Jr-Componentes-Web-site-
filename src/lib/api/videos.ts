import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { mockDelay } from './_mock/delay';
import { makeMockCollection, MOCK_KEYS } from './_mock/collection';
import { seedVideos } from './_mock/seed';
import type { VideoRow } from '../../types/database';
import type { ReelVideo } from '../../data/videos';
import { storageUrl } from '../storage';

const mock = makeMockCollection<VideoRow>(MOCK_KEYS.videos, seedVideos);

function toUI(row: VideoRow): ReelVideo {
  return {
    title: row.title,
    poster: storageUrl(row.poster_path),
    src: row.video_url && row.video_url !== 'about:blank'
      ? row.video_url
      : row.video_path ? storageUrl(row.video_path) : null,
  };
}

export async function listReel(): Promise<ReelVideo[]> {
  if (DATA_SOURCE === 'mock') {
    await mockDelay();
    return mock.list()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(toUI);
  }
  const sb = getSupabase();
  const { data, error } = await sb
    .from('videos').select('*').order('sort_order');
  if (error) throw new Error(error.message);
  return (data as VideoRow[]).map(toUI);
}

// CRUD de administracion: lee/escribe en Supabase si el modo lo pide, y usa
// la coleccion local en modo mock.
export const adminVideos = {
  list: async (): Promise<VideoRow[]> => {
    if (DATA_SOURCE === 'mock') return mock.list();
    const sb = getSupabase();
    const { data, error } = await sb.from('videos').select('*').order('sort_order');
    if (error) throw new Error(error.message);
    return (data ?? []) as VideoRow[];
  },

  getById: async (id: string): Promise<VideoRow | null> => {
    if (DATA_SOURCE === 'mock') return mock.getById(id) ?? null;
    const sb = getSupabase();
    const { data, error } = await sb.from('videos').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as VideoRow | null) ?? null;
  },

  create: async (row: Omit<VideoRow, 'id'>): Promise<VideoRow> => {
    if (DATA_SOURCE === 'mock') return mock.create(row);
    const sb = getSupabase();
    const { data, error } = await sb.from('videos').insert(row).select('*').single();
    if (error) throw new Error(error.message);
    return data as VideoRow;
  },

  update: async (id: string, patch: Partial<VideoRow>): Promise<VideoRow | null> => {
    if (DATA_SOURCE === 'mock') return mock.update(id, patch) ?? null;
    const sb = getSupabase();
    const { data, error } = await sb.from('videos').update(patch).eq('id', id).select('*').maybeSingle();
    if (error) throw new Error(error.message);
    return (data as VideoRow | null) ?? null;
  },

  remove: async (id: string): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mock.remove(id); return; }
    const sb = getSupabase();
    const { error } = await sb.from('videos').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  reorder: async (ids: string[]): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mock.reorder(ids); return; }
    const sb = getSupabase();
    // Actualiza sort_order por lotes (10, 20, 30…) para preservar huecos.
    await Promise.all(
      ids.map((id, i) => sb.from('videos').update({ sort_order: (i + 1) * 10 }).eq('id', id)),
    );
  },

  setPublished: async (id: string, p: boolean): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mock.setPublished(id, p); return; }
    const sb = getSupabase();
    const { error } = await sb.from('videos').update({ published: p }).eq('id', id);
    if (error) throw new Error(error.message);
  },
};
