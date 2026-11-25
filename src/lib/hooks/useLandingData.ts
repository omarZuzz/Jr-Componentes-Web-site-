// Hooks TanStack Query consumidos por la landing. staleTime global = 5 min.

import { useQuery } from '@tanstack/react-query';
import { listPublished as listProducts }   from '../api/products';
import { listPublished as listAllies }     from '../api/allies';
import { listPublished as listCases }      from '../api/cases';
import { listReel }                        from '../api/videos';
import { listPublished as listLocations }  from '../api/locations';
import { listPublished as listHero }       from '../api/hero';
import { getSettings }                     from '../api/settings';

export function useProducts() {
  return useQuery({ queryKey: ['products', 'published'], queryFn: listProducts });
}

export function useAllies() {
  return useQuery({ queryKey: ['allies', 'published'], queryFn: listAllies });
}

export function useCases() {
  return useQuery({ queryKey: ['cases', 'published'], queryFn: listCases });
}

export function useVideos() {
  return useQuery({ queryKey: ['videos', 'reel'], queryFn: listReel });
}

export function useLocations() {
  return useQuery({ queryKey: ['locations', 'published'], queryFn: listLocations });
}

export function useHeroSlides() {
  return useQuery({ queryKey: ['hero', 'published'], queryFn: listHero });
}

export function useSettings() {
  return useQuery({ queryKey: ['site_settings'], queryFn: getSettings });
}
