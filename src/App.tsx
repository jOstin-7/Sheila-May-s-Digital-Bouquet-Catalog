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
import Login from './pages/admin/Login.tsx'
import Dashboard from './pages/admin/Dashboard.tsx'
import Analytics from './pages/admin/Analytics.tsx'
import Products from './pages/admin/Products.tsx'
import ProductForm from './pages/admin/ProductForm.tsx'
import Options from './pages/admin/Options.tsx'
import ShopInfo from './pages/admin/ShopInfo.tsx'
import Present from './pages/admin/Present.tsx'
import Accounts from './pages/admin/Accounts.tsx'
import OwnerOnly from './components/OwnerOnly.tsx'

export default function App() {
  return (
    <>
    <BodyBlooms />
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
      <Route path="admin/present" element={<RequireAuth><Present /></RequireAuth>} />
      <Route path="admin" element={<RequireAuth><AdminLayout /></RequireAuth>}>
        <Route index element={<Dashboard />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<ProductForm editing={false} />} />
        <Route path="products/:id/edit" element={<ProductForm editing />} />
        <Route path="options" element={<Options />} />
        <Route path="shop-info" element={<ShopInfo />} />
        <Route path="accounts" element={<OwnerOnly><Accounts /></OwnerOnly>} />
      </Route>
    </Routes>
    </>
  )
}
