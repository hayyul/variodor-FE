import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import './index.css';
import './i18n';
import Home from './pages/Home.tsx';
import Catalog from './pages/Catalog.tsx';
import Product from './pages/Product.tsx';
import Admin from './pages/Admin.tsx';
import Header from './components/Header.tsx';
import Footer from './components/Footer.tsx';
import { usePrefetch } from './hooks/usePrefetch.ts';

function Layout() {
  const { pathname, search } = useLocation();
  const navigationType = useNavigationType();

  // Global prefetching
  usePrefetch();

  // New pages start at the top; back and forward keep the visitor's place.
  React.useLayoutEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, search]);

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/product/:id" element={<Product />} />
          <Route
            path="/admin"
            element={
              <div className="mx-auto max-w-6xl px-4 pb-6 pt-28">
                <Admin />
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Layout />
  </BrowserRouter>
);
