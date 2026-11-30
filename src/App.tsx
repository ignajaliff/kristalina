import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import UpdateAvailableNotice from "./components/UpdateAvailableNotice";
import AdminLayout from "./components/AdminLayout";
import SellerLayout from "./components/SellerLayout";

// Páginas
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import DashboardGlobal from "./pages/DashboardGlobal";
import DashboardServicio from "./pages/DashboardServicio";
import SellerProspects from "./pages/SellerProspects";
import SellerDashboardMain from "./pages/SellerDashboardMain";
import NotFound from "./pages/NotFound";
import ProspectForm from "./pages/ProspectForm";
import GestionPagos from "./pages/GestionPagos";
import GestionEdificiosNew from "./pages/GestionEdificiosNew";
import EdificioDetail from "./pages/EdificioDetail";
import Clientes from "./pages/Clientes";
import ProspectoDetalle from "./pages/ProspectoDetalle";
import EnviarPresupuesto from "./pages/EnviarPresupuesto";
import CargaDirecta from "./pages/CargaDirecta";
import PagoDetalle from "./pages/PagoDetalle";
import CargarFacturaPago from "./pages/CargarFacturaPago";
import NuevoReporte from "./pages/NuevoReporte";
import EditarGestion from "./pages/EditarGestion";
import ConfirmarPago from "./pages/ConfirmarPago";
import EmitirFactura from "./pages/EmitirFactura";
import Presupuestos from "./pages/Presupuestos";
import PresupuestoDetalle from "./pages/PresupuestoDetalle";
import AceptarPresupuesto from "./pages/AceptarPresupuesto";
import ConfigurarPagos from "./pages/ConfigurarPagos";
import RedireccionRutaVieja from "./features/presupuestos/components/RedireccionRutaVieja";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      {/* Aviso flotante cuando se despliega una versión nueva */}
      <UpdateAvailableNotice />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Ruta pública */}
            <Route path="/login" element={<Login />} />
            
            {/* Rutas protegidas para administrador con layout persistente */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['administrador']}>
                <AdminLayout />
              </ProtectedRoute>
            }>
              <Route index element={<AdminDashboard />} />
              <Route path="global" element={<DashboardGlobal />} />
              <Route path="servicio/:servicio" element={<DashboardServicio />} />
              <Route path="prospects" element={<ProspectForm />} />
              <Route path="clientes" element={<Clientes />} />
              <Route path="clientes/:id" element={<ProspectoDetalle />} />
              <Route path="clientes/:id/presupuesto" element={<EnviarPresupuesto />} />
              {/* Presupuestos y contratos (un solo CRM) */}
              <Route path="presupuestos" element={<Presupuestos />} />
              <Route path="presupuestos/carga-directa" element={<CargaDirecta />} />
              <Route path="presupuestos/:id" element={<PresupuestoDetalle />} />
              <Route path="presupuestos/:id/aceptar" element={<AceptarPresupuesto />} />
              <Route path="presupuestos/:id/pagos" element={<ConfigurarPagos />} />
              {/* Rutas anteriores: redirigen al CRM unificado */}
              <Route path="quotes" element={<Navigate to="/admin/presupuestos" replace />} />
              <Route path="quotes/:id" element={<RedireccionRutaVieja base="/admin/presupuestos" />} />
              <Route path="quotes/:id/aceptar" element={<RedireccionRutaVieja base="/admin/presupuestos" sufijo="/aceptar" />} />
              <Route path="accepted-quotes" element={<Navigate to="/admin/presupuestos" replace />} />
              <Route path="accepted-quotes/carga-directa" element={<Navigate to="/admin/presupuestos/carga-directa" replace />} />
              <Route path="accepted-quotes/:id/editar" element={<RedireccionRutaVieja base="/admin/presupuestos" />} />
              <Route path="gestion" element={<GestionPagos />} />
              <Route path="gestion/:id/editar" element={<EditarGestion />} />
              <Route path="gestion/:id/pagos/:mes/confirmar" element={<ConfirmarPago />} />
              <Route path="gestion/:id/pagos/:mes/emitir-factura" element={<EmitirFactura />} />
              <Route path="edificios" element={<GestionEdificiosNew />} />
              <Route path="edificios/:id" element={<EdificioDetail />} />
              <Route path="edificios/:id/pagos/factura" element={<CargarFacturaPago />} />
              <Route path="edificios/:id/pagos/:mes" element={<PagoDetalle />} />
              <Route path="edificios/:id/reportes/nuevo" element={<NuevoReporte />} />
            </Route>
            
            {/* Rutas protegidas para vendedor con layout persistente */}
            <Route path="/seller" element={
              <ProtectedRoute allowedRoles={['vendedor']}>
                <SellerLayout />
              </ProtectedRoute>
            }>
              <Route index element={<SellerDashboardMain />} />
              <Route path="dashboard" element={<SellerDashboardMain />} />
              <Route path="prospects" element={<SellerProspects />} />
              <Route path="clientes" element={<Clientes />} />
              <Route path="clientes/:id" element={<ProspectoDetalle />} />
              <Route path="clientes/:id/presupuesto" element={<EnviarPresupuesto />} />
              {/* Presupuestos y contratos del vendedor: ve y acepta; no edita contratos */}
              <Route path="presupuestos" element={<Presupuestos />} />
              <Route path="presupuestos/:id" element={<PresupuestoDetalle />} />
              <Route path="presupuestos/:id/aceptar" element={<AceptarPresupuesto />} />
              <Route path="quotes" element={<Navigate to="/seller/presupuestos" replace />} />
              <Route path="quotes/:id" element={<RedireccionRutaVieja base="/seller/presupuestos" />} />
              <Route path="quotes/:id/aceptar" element={<RedireccionRutaVieja base="/seller/presupuestos" sufijo="/aceptar" />} />
              <Route path="accepted-quotes" element={<Navigate to="/seller/presupuestos" replace />} />
            </Route>
            
            {/* Redirección de ruta raíz a login */}
            <Route path="/" element={<Navigate to="/login" />} />
            
            {/* Ruta de 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
