export type ReelVideo = {
  title: string;
  poster: string;
  src: string | null; // TODO: reemplazar con los .mp4 reales
};

// Orden del carrete: [0] centro, [1] izquierda, [2] derecha
export const REEL_VIDEOS: ReelVideo[] = [
  { title: 'Potencia B-RAD en terreno', poster: '/assets/video1_poster.jpg', src: null },
  { title: 'Hay que saber hablar',       poster: '/assets/video2_poster.jpg', src: null },
  { title: 'Tenemos stock',              poster: '/assets/video3_poster.jpg', src: null },
];
