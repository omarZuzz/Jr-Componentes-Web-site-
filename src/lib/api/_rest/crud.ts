// Helper REST para el patron CRUD estandar del backend Laravel.
// Cada recurso tiene:
//   GET  /api/{resource}?all=1           lista (filtrada o no por published)
//   GET  /api/admin/{resource}/{id}      detalle (solo admin)
//   POST /api/{resource}                 crear
//   PATCH /api/{resource}/{id}           actualizar parcial
//   DELETE /api/{resource}/{id}          borrar (admin)
//   POST /api/admin/{resource}/reorder   reordenar ids

import { http, httpData } from '../../http';

export function restCrud<Row extends { id: string; sort_order?: number; published?: boolean }>(
  publicPath: string,       // e.g. "brands"
  adminResource: string,    // e.g. "brands" (clave del AdminShowController)
) {
  return {
    listPublic: () => httpData<Row[]>(`/api/${publicPath}`),
    listAll: () => httpData<Row[]>(`/api/${publicPath}`, { query: { all: 1 } }),
    getById: (id: string) => httpData<Row>(`/api/admin/${adminResource}/${id}`),
    create: (patch: Partial<Row>) => httpData<Row>(`/api/${publicPath}`, { method: 'POST', body: patch }),
    update: (id: string, patch: Partial<Row>) =>
      httpData<Row>(`/api/${publicPath}/${id}`, { method: 'PATCH', body: patch }),
    remove: (id: string) => http(`/api/${publicPath}/${id}`, { method: 'DELETE' }),
    reorder: (ids: string[]) =>
      http(`/api/admin/${adminResource}/reorder`, { method: 'POST', body: { ids } }),
    setPublished: (id: string, published: boolean) =>
      httpData<Row>(`/api/${publicPath}/${id}`, { method: 'PATCH', body: { published } }),
  };
}
