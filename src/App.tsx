import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LocationSelectorModal } from './components/LocationSelectorModal';
import { PrimaryNav } from './components/PrimaryNav';
import { ShoppingListDrawer } from './components/ShoppingListDrawer';
import { LocationProvider } from './context/LocationContext';
import { ShoppingListProvider } from './context/ShoppingListContext';
import { AboutPage } from './pages/AboutPage';
import { ContactsPage } from './pages/ContactsPage';
import { DiscountsPage } from './pages/DiscountsPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PartnershipPage } from './pages/PartnershipPage';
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
      {/* На головній сторінці навігація розташована безпосередньо під головним блоком */}
      {!isHomePage && <PrimaryNav />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/discounts" element={<DiscountsPage />} />
          <Route path="/stores" element={<StoresPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/partnership" element={<PartnershipPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <LocationSelectorModal />
      <ShoppingListDrawer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter basename="/Znyzhko.com">
      <LocationProvider>
        <ShoppingListProvider>
          <ScrollToTop />
          <AppLayout />
        </ShoppingListProvider>
      </LocationProvider>
    </BrowserRouter>
  );
};

export default App;
