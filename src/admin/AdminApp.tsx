import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AdminProvider } from './auth/AdminProvider';
import { ProtectedRoute } from './auth/ProtectedRoute';
import AdminLayout from './layout/AdminLayout';
import LoginPage from './pages/LoginPage';
import Resumen from './pages/Resumen';
import CatalogoList from './pages/Catalogo/CatalogoList';
import ProductEditor from './pages/Catalogo/ProductEditor';
import ImportProducts from './pages/Catalogo/ImportProducts';
import AjustesPage from './pages/Ajustes/AjustesPage';
import SedesPage from './pages/Sedes/SedesPage';
import CategoriasPage from './pages/Categorias/CategoriasPage';
import AliadosPage from './pages/Aliados/AliadosPage';
import OperacionesPage from './pages/Operaciones/OperacionesPage';
import VideosPage from './pages/Videos/VideosPage';
import HeroPage from './pages/Hero/HeroPage';
import SolicitudesPage from './pages/Solicitudes/SolicitudesPage';
import SolicitudDetail from './pages/Solicitudes/SolicitudDetail';
import UsuariosPage from './pages/Usuarios/UsuariosPage';

export default function AdminApp() {
  return (
    <AdminProvider>
      <Toaster position="top-right" theme="dark" richColors closeButton toastOptions={{ style: { fontFamily: 'Inter, sans-serif' } }} />
      <Routes>
        <Route path="login" element={<LoginPage />} />

        <Route
          path="*"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <Routes>
                  <Route index element={<Resumen />} />
                  <Route path="catalogo" element={<CatalogoList />} />
                  <Route path="catalogo/importar" element={<ImportProducts />} />
                  <Route path="catalogo/nuevo" element={<ProductEditor />} />
                  <Route path="catalogo/:id" element={<ProductEditor />} />
                  <Route path="categorias" element={<CategoriasPage />} />
                  <Route path="aliados" element={<AliadosPage />} />
                  <Route path="operaciones" element={<OperacionesPage />} />
                  <Route path="videos" element={<VideosPage />} />
                  <Route path="sedes" element={<SedesPage />} />
                  <Route path="hero" element={<HeroPage />} />
                  <Route path="ajustes" element={<AjustesPage />} />

                  <Route
                    path="solicitudes"
                    element={
                      <ProtectedRoute requireRole="admin">
                        <SolicitudesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="solicitudes/:id"
                    element={
                      <ProtectedRoute requireRole="admin">
                        <SolicitudDetail />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="usuarios"
                    element={
                      <ProtectedRoute requireRole="admin">
                        <UsuariosPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/admin" replace />} />
                </Routes>
              </AdminLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </AdminProvider>
  );
}
