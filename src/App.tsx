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
import SellerProspects from "./pages/SellerProspects";
import SellerQuotes from "./pages/SellerQuotes";
import SellerAcceptedQuotes from "./pages/SellerAcceptedQuotes";
import SellerDashboardMain from "./pages/SellerDashboardMain";
import NotFound from "./pages/NotFound";
import ProspectForm from "./pages/ProspectForm";
import QuotesTable from "./pages/QuotesTable";
import AcceptedQuotes from "./pages/AcceptedQuotes";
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
import RegistrarEdificio from "./pages/RegistrarEdificio";
import EditarGestion from "./pages/EditarGestion";
import ConfirmarPago from "./pages/ConfirmarPago";
import EmitirFactura from "./pages/EmitirFactura";
import PresupuestoDetalle from "./pages/PresupuestoDetalle";
import AceptarPresupuesto from "./pages/AceptarPresupuesto";
import EditarContrato from "./pages/EditarContrato";
import PresupuestosAceptados from "./pages/PresupuestosAceptados";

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
              <Route path="prospects" element={<ProspectForm />} />
              <Route path="clientes" element={<Clientes />} />
              <Route path="clientes/:id" element={<ProspectoDetalle />} />
              <Route path="clientes/:id/presupuesto" element={<EnviarPresupuesto />} />
              <Route path="quotes" element={<QuotesTable />} />
              <Route path="quotes/:id" element={<PresupuestoDetalle />} />
              <Route path="quotes/:id/aceptar" element={<AceptarPresupuesto />} />
              <Route path="accepted-quotes" element={<PresupuestosAceptados />} />
              <Route path="accepted-quotes/carga-directa" element={<CargaDirecta />} />
              <Route path="accepted-quotes/:id/editar" element={<EditarContrato />} />
              <Route path="gestion" element={<GestionPagos />} />
              <Route path="gestion/nuevo" element={<RegistrarEdificio />} />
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
              <Route path="quotes" element={<SellerQuotes />} />
              <Route path="quotes/:id" element={<PresupuestoDetalle />} />
              <Route path="quotes/:id/aceptar" element={<AceptarPresupuesto />} />
              <Route path="accepted-quotes" element={<SellerAcceptedQuotes />} />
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
