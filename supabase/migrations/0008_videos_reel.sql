-- Asigna los video_path subidos al bucket videos/reel y agrega el 4o slot.
-- video_url se limpia (eran about:blank placeholders).

update public.videos set video_path = 'videos/reel/IMG_0509.mp4', video_url = null where sort_order = 10;
update public.videos set video_path = 'videos/reel/IMG_0510.mp4', video_url = null where sort_order = 20;
update public.videos set video_path = 'videos/reel/IMG_0511.mp4', video_url = null where sort_order = 30;

insert into public.videos (title, poster_path, video_path, sort_order, published)
  values ('Video adicional', null, 'videos/reel/IMG_0512.mp4', 40, true)
  on conflict do nothing;
