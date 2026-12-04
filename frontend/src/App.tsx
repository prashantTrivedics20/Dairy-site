import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthContext, useAuthState } from './hooks/useAuth'
import { ToastProvider } from './components/ui/Toast'
import { LanguageProvider } from './contexts/LanguageContext'
import OwnerLayout from './components/OwnerLayout'

// Auth pages
import Login from './pages/auth/Login'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'

// Super Admin pages
import AdminDashboard from './pages/admin/Dashboard'
import AdminDairyList from './pages/admin/DairyList'
import DairyForm from './pages/admin/DairyForm'
import DairyDetail from './pages/admin/DairyDetail'
import Plans from './pages/admin/Plans'
import Announcements from './pages/admin/Announcements'
import AuditLog from './pages/admin/AuditLog'

// Owner pages
import OwnerDashboard from './pages/owner/Dashboard'
import OwnerCustomers from './pages/owner/Customers'
import OwnerCustomerDetail from './pages/owner/CustomerDetail'
import OwnerDeliveries from './pages/owner/Deliveries'
import OwnerPayments from './pages/owner/Payments'
import OwnerProfile from './pages/owner/Profile'
import OwnerItemTypes from './pages/owner/ItemTypes'
import OwnerSuppliers from './pages/owner/Suppliers'
import OwnerSupplierDetail from './pages/owner/SupplierDetail'
import OwnerRetailCustomers from './pages/owner/RetailCustomers'
import OwnerRetailCustomerDetail from './pages/owner/RetailCustomerDetail'

// Landing page
import Landing from './pages/Landing'

function Loader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="spinner" style={{ width: '32px', height: '32px' }} />
    </div>
  )
}

export default function App() {
  const auth = useAuthState()

  if (auth.loading) return <Loader />

  return (
    <ToastProvider>
      <AuthContext.Provider value={auth}>
        <LanguageProvider>
          <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={
              auth.isLoggedIn
                ? <Navigate to={auth.isAdmin ? '/admin' : '/dashboard'} replace />
                : <Landing />
            } />
            <Route path="/login" element={
              auth.isLoggedIn
                ? <Navigate to={auth.isAdmin ? '/admin' : '/dashboard'} replace />
                : <Login />
            } />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Super Admin routes */}
            <Route path="/admin" element={
              auth.isAdmin ? <AdminDashboard /> : <Navigate to="/login" replace />
            } />
            <Route path="/admin/dairies" element={
              auth.isAdmin ? <AdminDairyList /> : <Navigate to="/login" replace />
            } />
            <Route path="/admin/dairies/new" element={
              auth.isAdmin ? <DairyForm /> : <Navigate to="/login" replace />
            } />
            <Route path="/admin/dairies/:id" element={
              auth.isAdmin ? <DairyDetail /> : <Navigate to="/login" replace />
            } />
            <Route path="/admin/dairies/:id/edit" element={
              auth.isAdmin ? <DairyForm /> : <Navigate to="/login" replace />
            } />
            <Route path="/admin/plans" element={
              auth.isAdmin ? <Plans /> : <Navigate to="/login" replace />
            } />
            <Route path="/admin/announcements" element={
              auth.isAdmin ? <Announcements /> : <Navigate to="/login" replace />
            } />
            <Route path="/admin/audit" element={
              auth.isAdmin ? <AuditLog /> : <Navigate to="/login" replace />
            } />

            {/* Owner routes - wrapped in layout */}
            <Route path="/dashboard" element={
              auth.isOwner || auth.isStaff
                ? <OwnerLayout><OwnerDashboard /></OwnerLayout>
                : <Navigate to="/login" replace />
            } />
            <Route path="/dashboard/customers" element={
              auth.isOwner || auth.isStaff
                ? <OwnerLayout><OwnerCustomers /></OwnerLayout>
                : <Navigate to="/login" replace />
            } />
            <Route path="/dashboard/customers/:id" element={
              auth.isOwner || auth.isStaff
                ? <OwnerLayout><OwnerCustomerDetail /></OwnerLayout>
                : <Navigate to="/login" replace />
            } />
            <Route path="/dashboard/deliveries" element={
              auth.isOwner || auth.isStaff
                ? <OwnerLayout><OwnerDeliveries /></OwnerLayout>
                : <Navigate to="/login" replace />
            } />
            <Route path="/dashboard/payments" element={
              auth.isOwner || auth.isStaff
                ? <OwnerLayout><OwnerPayments /></OwnerLayout>
                : <Navigate to="/login" replace />
            } />
            <Route path="/dashboard/profile" element={
              auth.isOwner || auth.isStaff
                ? <OwnerLayout><OwnerProfile /></OwnerLayout>
                : <Navigate to="/login" replace />
            } />
            <Route path="/dashboard/settings/items" element={
              auth.isOwner || auth.isStaff
                ? <OwnerLayout><OwnerItemTypes /></OwnerLayout>
                : <Navigate to="/login" replace />
            } />
            <Route path="/dashboard/suppliers" element={
              auth.isOwner || auth.isStaff
                ? <OwnerLayout><OwnerSuppliers /></OwnerLayout>
                : <Navigate to="/login" replace />
            } />
            <Route path="/dashboard/suppliers/:id" element={
              auth.isOwner || auth.isStaff
                ? <OwnerLayout><OwnerSupplierDetail /></OwnerLayout>
                : <Navigate to="/login" replace />
            } />
            <Route path="/dashboard/retail-customers" element={
              auth.isOwner || auth.isStaff
                ? <OwnerLayout><OwnerRetailCustomers /></OwnerLayout>
                : <Navigate to="/login" replace />
            } />
            <Route path="/dashboard/retail-customers/:id" element={
              auth.isOwner || auth.isStaff
                ? <OwnerLayout><OwnerRetailCustomerDetail /></OwnerLayout>
                : <Navigate to="/login" replace />
            } />

            {/* Default redirects */}
            <Route path="/" element={
              auth.isLoggedIn
                ? <Navigate to={auth.isAdmin ? '/admin' : '/dashboard'} replace />
                : <Landing />
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        </LanguageProvider>
      </AuthContext.Provider>
    </ToastProvider>
  )
}
