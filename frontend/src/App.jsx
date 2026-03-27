import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'

// Lazy-load every route so only the current page's code is downloaded
const Home            = lazy(() => import('./pages/Home'))
const Products        = lazy(() => import('./pages/Products'))
const ProductDetail   = lazy(() => import('./pages/ProductDetail'))
const Login           = lazy(() => import('./pages/Login'))
const Signup          = lazy(() => import('./pages/Signup'))
const Checkout        = lazy(() => import('./pages/Checkout'))
const Profile         = lazy(() => import('./pages/Profile'))
const OrderSuccess    = lazy(() => import('./pages/OrderSuccess'))
const VerifyEmail     = lazy(() => import('./pages/VerifyEmail'))
const About           = lazy(() => import('./pages/About'))
const Contact         = lazy(() => import('./pages/Contact'))
const FAQ             = lazy(() => import('./pages/FAQ'))
const DashboardLayout = lazy(() => import('./layouts/DashboardLayout'))
const Dashboard       = lazy(() => import('./pages/dashboard/Dashboard'))
const DashboardProducts = lazy(() => import('./pages/dashboard/DashboardProducts'))
const DashboardOrders   = lazy(() => import('./pages/dashboard/DashboardOrders'))
const DashboardUsers    = lazy(() => import('./pages/dashboard/DashboardUsers'))
const DashboardPages    = lazy(() => import('./pages/dashboard/DashboardPages'))
const DashboardSettings = lazy(() => import('./pages/dashboard/DashboardSettings'))

function PageLoader() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f7f5ef',
    }}>
      <div style={{
        width: 28,
        height: 28,
        border: '2.5px solid #111',
        borderTopColor: 'transparent',
        borderRadius: '50%',
        animation: 'page-spin 0.55s linear infinite',
      }} />
      <style>{`@keyframes page-spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/"               element={<Home />} />
              <Route path="/products"       element={<Products />} />
              <Route path="/products/:id"   element={<ProductDetail />} />
              <Route path="/login"          element={<Login />} />
              <Route path="/signup"         element={<Signup />} />
              <Route path="/checkout"       element={<Checkout />} />
              <Route path="/profile"        element={<Profile />} />
              <Route path="/order-success"  element={<OrderSuccess />} />
              <Route path="/verify-email"   element={<VerifyEmail />} />
              <Route path="/about"          element={<About />} />
              <Route path="/contact"        element={<Contact />} />
              <Route path="/faq"            element={<FAQ />} />
              <Route path="/admin" element={<DashboardLayout />}>
                <Route index element={<Navigate to="overview" replace />} />
                <Route path="overview"  element={<Dashboard />} />
                <Route path="products"  element={<DashboardProducts />} />
                <Route path="orders"    element={<DashboardOrders />} />
                <Route path="users"     element={<DashboardUsers />} />
                <Route path="pages"     element={<DashboardPages />} />
              <Route path="settings"  element={<DashboardSettings />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  )
}
