-- Publicar los 3 videos del reel (seed los dejaba en false mientras no habia mp4).
update public.videos set published = true where published = false;
