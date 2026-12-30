import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { mockDelay } from './_mock/delay';
import { seedSiteSettings } from './_mock/seed';
import { MOCK_KEYS } from './_mock/collection';
import { httpData } from '../http';
import type { SiteSettingsRow } from '../../types/database';

function readMock(): SiteSettingsRow {
  if (typeof localStorage === 'undefined') return seedSiteSettings();
  try {
    const raw = localStorage.getItem(MOCK_KEYS.site_settings);
    if (!raw) {
      const seeded = seedSiteSettings();
      localStorage.setItem(MOCK_KEYS.site_settings, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw) as SiteSettingsRow;
  } catch {
    return seedSiteSettings();
  }
}

function writeMock(row: SiteSettingsRow): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(MOCK_KEYS.site_settings, JSON.stringify(row));
  } catch {
    /* silencioso */
  }
}

export async function getSettings(): Promise<SiteSettingsRow> {
  if (DATA_SOURCE === 'mock') {
    await mockDelay();
    return readMock();
  }
  if (DATA_SOURCE === 'rest') {
    return httpData<SiteSettingsRow>('/api/settings');
  }
  const sb = getSupabase();
  const { data, error } = await sb.from('site_settings').select('*').eq('id', 1).single();
  if (error) throw new Error(error.message);
  return data as SiteSettingsRow;
}

export const adminSettings = {
  get: async (): Promise<SiteSettingsRow> => {
    if (DATA_SOURCE === 'mock') return readMock();
    if (DATA_SOURCE === 'rest') return httpData<SiteSettingsRow>('/api/settings');
    const sb = getSupabase();
    const { data, error } = await sb.from('site_settings').select('*').eq('id', 1).single();
    if (error) throw new Error(error.message);
    return data as SiteSettingsRow;
  },

  update: async (patch: Partial<SiteSettingsRow>): Promise<SiteSettingsRow> => {
    if (DATA_SOURCE === 'mock') {
      const current = readMock();
      const next: SiteSettingsRow = { ...current, ...patch, id: 1, updated_at: new Date().toISOString() };
      writeMock(next);
      return next;
    }
    if (DATA_SOURCE === 'rest') {
      return httpData<SiteSettingsRow>('/api/settings', { method: 'PATCH', body: patch });
    }
    const sb = getSupabase();
    const { data, error } = await sb.from('site_settings').update(patch).eq('id', 1).select('*').single();
    if (error) throw new Error(error.message);
    return data as SiteSettingsRow;
  },
};
