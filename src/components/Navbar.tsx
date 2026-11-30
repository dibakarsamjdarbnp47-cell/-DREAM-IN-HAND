import React, { useState } from 'react';
import { ChevronDown, Globe, Menu, ShoppingBag, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ORDERED_NAV_ITEMS } from '../i18n/translations.ts';
import type { NavPage } from '../types/index.ts';

export const Navbar: React.FC = () => {
  const { lang, setLang, page, navigate, user, logout, cart, setCartOpen } = useApp();
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isAdmin = user && ['super_admin', 'admin', 'regional_manager'].includes(user.role);

  const handleNav = (target: NavPage) => {
    setDirectoryOpen(false);
    setMobileOpen(false);
    navigate(target);
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-[#0B162C] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-amber-400 rounded"
        >
          <img
            src="/assets/aistudio/IMG-20261127-WA0036_b9fb8d3d.jpg"
            alt="WVDH Official Logo"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full bg-white object-contain p-0.5 border border-amber-500/60 shrink-0"
          />
          <span className="font-display text-lg font-bold tracking-tight text-white">WVDH</span>
        </button>

        {/* Zone 2: Concise single-line primary navigation + Ordered 1-14 Directory */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-200">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              page === 'home'
                ? 'border-amber-400 text-white'
                : 'border-transparent hover:text-amber-300'
            }`}
          >
            {lang === 'bn' ? 'হোম' : 'Home'}
          </button>
          <button
            type="button"
            onClick={() => handleNav('product')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              page === 'product'
                ? 'border-amber-400 text-white'
                : 'border-transparent hover:text-amber-300'
            }`}
          >
            {lang === 'bn' ? 'প্রোডাক্ট' : 'PRODUCT'}
          </button>
          <button
            type="button"
            onClick={() => handleNav('brochure')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              page === 'brochure'
                ? 'border-amber-400 text-white'
                : 'border-transparent hover:text-amber-300'
            }`}
          >
            {lang === 'bn' ? 'বিজনেস ব্রোশিওর' : 'Business Brochure'}
          </button>
          <button
            type="button"
            onClick={() => handleNav('erp')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              page === 'erp' || page === 'account'
                ? 'border-amber-400 text-white'
                : 'border-transparent hover:text-amber-300'
            }`}
          >
            {lang === 'bn' ? 'ইআরপি পোর্টাল' : 'ERP Portal'}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setDirectoryOpen((v) => !v)}
              className="flex items-center gap-1 whitespace-nowrap shrink-0 py-1 text-slate-200 hover:text-amber-300 transition-colors"
              aria-expanded={directoryOpen}
            >
              <span>{lang === 'bn' ? 'মেনু (১–১৪)' : 'Menu (1–14)'}</span>
              <ChevronDown className="w-4 h-4" />
            </button>

            {directoryOpen && (
              <div className="absolute right-0 mt-3 w-80 bg-white text-slate-900 rounded-lg border border-slate-200 shadow-xl p-4 z-50">
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-200">
                  <span className="text-xs font-semibold text-slate-500">
                    {lang === 'bn' ? 'সম্পূর্ণ নেভিগেশন (১–১৪)' : 'Navigation Directory (1–14)'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#0B162C] hover:text-[#B91C1C] whitespace-nowrap"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>{lang === 'en' ? 'বাংলা' : 'English'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1">
                  {ORDERED_NAV_ITEMS.map((item, idx) => (
                    <button
                      key={item.page}
                      type="button"
                      onClick={() => handleNav(item.page)}
                      className={`text-left px-2.5 py-2 rounded text-xs font-medium transition-colors whitespace-nowrap truncate ${
                        page === item.page
                          ? 'bg-[#0B162C] text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="font-mono-num text-[11px] opacity-60 mr-1.5">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      {lang === 'bn' ? item.bn : item.en}
                    </button>
                  ))}
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDirectoryOpen(false);
                      setCartOpen(true);
                    }}
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-[#0B162C]"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Cart ({cartCount})</span>
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleNav('admin')}
                      className="flex items-center gap-1 text-xs font-semibold text-[#B91C1C] hover:underline"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Admin Panel</span>
                    </button>
                  )}
                  {user && (
                    <button
                      type="button"
                      onClick={() => {
                        setDirectoryOpen(false);
                        void logout();
                      }}
                      className="text-xs font-medium text-slate-500 hover:text-[#B91C1C]"
                    >
                      Logout
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav(user ? (isAdmin ? 'admin' : 'erp') : 'join')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            {user
              ? isAdmin
                ? 'Admin Panel'
                : user.memberCode || 'My ERP'
              : lang === 'bn'
              ? 'ফ্রি জয়েন'
              : 'Join Free'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded text-slate-200 hover:text-white hover:bg-white/10 min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Ordered Navigation Drawer (Exact 1-14 Order) */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0B162C] border-t border-white/10 px-4 py-4 space-y-3 max-h-[80vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 min-h-[44px] px-2"
            >
              <Globe className="w-4 h-4" />
              <span>{lang === 'en' ? 'Switch to বাংলা' : 'Switch to English'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setCartOpen(true);
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-white min-h-[44px] px-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart ({cartCount})</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {ORDERED_NAV_ITEMS.map((item, idx) => (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`text-left px-3 py-2.5 rounded text-sm font-medium min-h-[44px] ${
                  page === item.page
                    ? 'bg-[#B91C1C] text-white'
                    : 'bg-white/5 text-slate-200 hover:bg-white/10'
                }`}
              >
                <span className="font-mono-num text-xs opacity-60 mr-1.5">{idx + 1}.</span>
                {lang === 'bn' ? item.bn : item.en}
              </button>
            ))}
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="w-full py-2.5 px-3 rounded bg-amber-500/20 text-amber-200 text-sm font-semibold text-left"
            >
              Admin Control Panel
            </button>
          )}
          {user && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                void logout();
              }}
              className="w-full py-2.5 px-3 rounded bg-white/10 text-slate-200 text-sm font-medium text-left"
            >
              Logout ({user.full_name})
            </button>
          )}
        </div>
      )}
    </header>
  );
};
