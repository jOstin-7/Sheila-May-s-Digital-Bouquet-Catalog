import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import BodyBlooms from './components/BodyBlooms.tsx'
import RequireAuth from './components/RequireAuth.tsx'
import PublicLayout from './components/PublicLayout.tsx'
import AdminLayout from './components/AdminLayout.tsx'
import Home from './pages/public/Home.tsx'
import Catalog from './pages/public/Catalog.tsx'
import ProductDetail from './pages/public/ProductDetail.tsx'
import About from './pages/public/About.tsx'
import Contact from './pages/public/Contact.tsx'
import Terms from './pages/public/Terms.tsx'
import Privacy from './pages/public/Privacy.tsx'
import NotFound from './pages/public/NotFound.tsx'
import AdminOnly from './components/AdminOnly.tsx'
import { PageLoader } from './components/Skeleton.tsx'

// Staff pages are only needed by the few people who sign in, so visitors never download them.
const Login = lazy(() => import('./pages/admin/Login.tsx'))
const ForgotPassword = lazy(() => import('./pages/admin/ForgotPassword.tsx'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard.tsx'))
const Analytics = lazy(() => import('./pages/admin/Analytics.tsx'))
const Products = lazy(() => import('./pages/admin/Products.tsx'))
const ProductForm = lazy(() => import('./pages/admin/ProductForm.tsx'))
const Options = lazy(() => import('./pages/admin/Options.tsx'))
const Present = lazy(() => import('./pages/admin/Present.tsx'))
const Seasonal = lazy(() => import('./pages/admin/Seasonal.tsx'))
const Announcement = lazy(() => import('./pages/admin/Announcement.tsx'))
const Archive = lazy(() => import('./pages/admin/Archive.tsx'))
const Accounts = lazy(() => import('./pages/admin/Accounts.tsx'))
const Activity = lazy(() => import('./pages/admin/Activity.tsx'))

export default function App() {
  return (
    <>
    <BodyBlooms />
    <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="catalog" element={<Catalog />} />
        <Route path="catalog/:id" element={<ProductDetail />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="terms" element={<Terms />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="admin/login" element={<Login />} />
      <Route path="admin/forgot" element={<ForgotPassword />} />
      <Route path="admin/present" element={<RequireAuth><Present /></RequireAuth>} />
      <Route path="admin" element={<RequireAuth><AdminLayout /></RequireAuth>}>
        <Route index element={<Dashboard />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<ProductForm editing={false} />} />
        <Route path="products/:id/edit" element={<ProductForm editing />} />
        <Route path="options" element={<Options />} />
        <Route path="archive" element={<Archive />} />
        <Route path="seasonal" element={<AdminOnly><Seasonal /></AdminOnly>} />
        <Route path="announcement" element={<AdminOnly><Announcement /></AdminOnly>} />
        <Route path="accounts" element={<AdminOnly><Accounts /></AdminOnly>} />
        <Route path="activity" element={<AdminOnly><Activity /></AdminOnly>} />
      </Route>
    </Routes>
    </Suspense>
    </>
  )
}
