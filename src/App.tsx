import React from 'react';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ProductsPage } from './pages/ProductsPage.tsx';
import { GamesPage } from './pages/GamesPage.tsx';
import { VideoPortalPage } from './pages/VideoPortalPage.tsx';
import { PhotoGalleryPage } from './pages/PhotoGalleryPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactSupportPage } from './pages/ContactSupportPage.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { JoinFreePage } from './pages/JoinFreePage.tsx';
import { AccountErpPage } from './pages/AccountErpPage.tsx';
import { BrochurePage } from './pages/BrochurePage.tsx';
import { AdminPanelPage } from './pages/AdminPanelPage.tsx';

const WvdhShell: React.FC = () => {
  const { page, toast } = useApp();

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <HomePage />;
      case 'product':
        return <ProductsPage />;
      case 'game':
        return <GamesPage />;
      case 'video':
        return <VideoPortalPage />;
      case 'photo':
        return <PhotoGalleryPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactSupportPage />;
      case 'login':
        return <LoginPage />;
      case 'account':
        return <AccountErpPage initialTab="overview" />;
      case 'network':
      case 'all-network':
        return <AccountErpPage initialTab="network" />;
      case 'brochure':
        return <BrochurePage />;
      case 'erp':
        return <AccountErpPage initialTab="overview" />;
      case 'join':
        return <JoinFreePage />;
      case 'admin':
        return <AdminPanelPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <CartDrawer />

      {toast && (
        <div
          role="status"
          className={`no-print fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-lg shadow-lg border text-xs font-medium ${
            toast.type === 'error'
              ? 'bg-red-950 text-white border-red-800'
              : toast.type === 'success'
              ? 'bg-[#0B162C] text-white border-amber-500/40'
              : 'bg-slate-900 text-white border-slate-700'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <WvdhShell />
    </AppProvider>
  );
}
