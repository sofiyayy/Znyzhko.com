import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LocationSelectorModal } from './components/LocationSelectorModal';
import { PrimaryNav } from './components/PrimaryNav';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ShoppingListDrawer } from './components/ShoppingListDrawer';
import { AuthProvider } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { ShoppingListProvider } from './context/ShoppingListContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactsPage } from './pages/ContactsPage';
import { DiscountsPage } from './pages/DiscountsPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PartnershipPage } from './pages/PartnershipPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { ShopAdminPage } from './pages/ShopAdminPage';
import { StoresPage } from './pages/StoresPage';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
};

const AppLayout: React.FC = () => {
  const { pathname } = useLocation();
  const isHomePage = pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      {!isHomePage && <PrimaryNav />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/discounts" element={<DiscountsPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/stores" element={<StoresPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/partnership" element={<PartnershipPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={['customer', 'shop_admin', 'admin']}>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/shop-admin"
            element={
              <ProtectedRoute allowedRoles={['shop_admin', 'admin']}>
                <ShopAdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <LocationSelectorModal />
      <ShoppingListDrawer />
    </div>
  );
};

const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export const App: React.FC = () => {
  return (
    <BrowserRouter basename={routerBasename}>
      <AuthProvider>
        <LocationProvider>
          <ShoppingListProvider>
            <ScrollToTop />
            <AppLayout />
          </ShoppingListProvider>
        </LocationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
