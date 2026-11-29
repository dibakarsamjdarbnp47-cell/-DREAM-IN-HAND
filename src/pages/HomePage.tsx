import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  FileText,
  Globe,
  PlayCircle,
  ShieldAlert,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { TEN_INCOME_CATEGORIES, t, type IncomeCategoryDetail } from '../i18n/translations.ts';
import { DualLegCalculator } from '../components/BinaryTreeDiagram.tsx';
import type { RankRow } from '../types/index.ts';

export const HomePage: React.FC = () => {
  const {
    lang,
    setLang,
    navigate,
    settings,
    ranks,
    verificationFlags,
    allRanksVerified,
    tours,
    products,
    addToCart,
  } = useApp();

  const [selectedIncome, setSelectedIncome] = useState<IncomeCategoryDetail | null>(null);
  const [compareLeft, setCompareLeft] = useState<string>('R-4');
  const [compareRight, setCompareRight] = useState<string>('R-11');

  const rankA: RankRow | undefined = ranks.find((r) => r.rank_code === compareLeft);
  const rankB: RankRow | undefined = ranks.find((r) => r.rank_code === compareRight);

  return (
    <div className="space-y-0">
      {/* 1. Corporate Hero Banner */}
      <section className="relative bg-[#0B162C] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-amber-300">
                <span>
                  {settings.prospectus_code || 'WDH/PROSP/2026-v3'} · 100% ZERO JOINING FEE
                </span>
                <button
                  type="button"
                  onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-white/20 text-white hover:border-amber-400 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-amber-400" />
                  <span>{lang === 'en' ? 'বাংলা সংস্করণ' : 'English Edition'}</span>
                </button>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-white text-balance">
                WATCH VIDEO, DREAM IN HAND PVT. LTD.
              </h1>

              <p className="text-lg sm:text-xl font-medium text-amber-300">
                {t(lang, 'tagline')}
              </p>

              <p className="text-base text-slate-200 leading-relaxed max-w-2xl">
                ভারতের প্রথম ডুয়েল-লেগ ডিজিটাল ভিডিও অ্যাড ও কনজিউমার ডিরেক্ট সেলিং প্রতিষ্ঠান।
              </p>

              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                {settings.hero_banner_subtext ||
                  'A structured consumer direct-selling and verified digital video engagement ecosystem built on transparent rank rules and dual-leg accountability.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('join')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold rounded transition-colors min-h-[44px]"
              >
                <span>{t(lang, 'joinFree')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('product')}
                className="inline-flex items-center gap-2 px-5 py-3 bg-white/10 hover:bg-white/15 text-white text-sm font-semibold rounded border border-white/15 transition-colors min-h-[44px]"
              >
                <ShoppingBag className="w-4 h-4 text-amber-300" />
                <span>{t(lang, 'exploreProducts')}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('brochure')}
                className="inline-flex items-center gap-2 px-5 py-3 text-amber-300 hover:text-white text-sm font-semibold transition-colors min-h-[44px]"
              >
                <FileText className="w-4 h-4" />
                <span>{t(lang, 'viewBrochure')}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[280px] rounded-lg overflow-hidden border border-white/15 bg-[#132347]">
              <img
                src="/src/assets/images/hero_corporate_enterprise_1795950545213.jpg"
                alt="WVDH Corporate Headquarters New Delhi"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-5">
                <p className="text-xs font-semibold text-amber-300">Corporate Headquarters</p>
                <p className="text-sm font-medium text-white">
                  Barakhamba Road, Connaught Place, New Delhi - 110001
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width Corporate Registry Strip */}
        <div className="border-t border-white/10 bg-[#081021]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <p className="text-slate-400">MCA CIN</p>
              <p className="font-mono-num font-semibold text-white mt-0.5">
                U74999DL2021PTC389210
              </p>
              <p className="text-amber-300 text-[11px]">
                {settings.mca_cin_verified === 'verified' ? 'Verified' : 'Pending Verification'}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Quality Management</p>
              <p className="font-semibold text-white mt-0.5">ISO 9001:2020 Certified</p>
              <p className="text-amber-300 text-[11px]">
                {settings.iso_verified === 'verified' ? 'Verified' : 'Pending Verification'}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Regulatory Alignment</p>
              <p className="font-semibold text-white mt-0.5">Direct Selling Rules 2021</p>
              <p className="text-amber-300 text-[11px]">
                {settings.ds_rules_verified === 'verified' ? 'Verified' : 'Pending Verification'}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Prospectus &amp; Entry Policy</p>
              <p className="font-mono-num font-semibold text-white mt-0.5">
                {settings.prospectus_code || 'WDH/PROSP/2026-v3'}
              </p>
              <p className="text-emerald-300 text-[11px]">100% Zero Joining Fee</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pending Verification Compliance Banner */}
      <section className="bg-amber-50 border-b border-amber-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-start gap-3 text-xs text-amber-950">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">{t(lang, 'pendingNotice')}: </span>
            <span>{t(lang, 'pendingSub')}</span>
          </div>
        </div>
      </section>

      {/* 2. Product Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-semibold text-[#B91C1C]">01. Consumer &amp; Business Portfolio</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {lang === 'bn' ? 'প্রোডাক্ট শোকেস' : 'Featured Product Categories'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('product')}
            className="text-sm font-semibold text-[#0B162C] hover:text-[#B91C1C] inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>Open Full Storefront</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {products.slice(0, 3).map((product) => (
            <div
              key={product.id}
              className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                      {product.category}
                    </div>
                  )}
                </div>
                <div className="p-5 space-y-2">
                  <p className="text-xs text-slate-500">{product.category}</p>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {lang === 'bn' ? product.name_bn : product.name}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {lang === 'bn' ? product.description_bn : product.description}
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="text-xs">
                  <span className="text-slate-400 line-through font-mono-num mr-2">
                    ₹{product.mrp}
                  </span>
                  <span className="font-mono-num text-sm font-bold text-slate-900">
                    DP ₹{product.distributor_price}
                  </span>
                  <span className="text-slate-400 mx-1.5">·</span>
                  <span className="font-mono-num font-semibold text-[#B91C1C]">
                    {product.bv} BV
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(product, 1)}
                  className="px-3 py-1.5 bg-[#0B162C] hover:bg-[#B91C1C] text-white text-xs font-semibold rounded transition-colors whitespace-nowrap"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Dual-Leg Business Model & Live Calculator */}
      <section className="bg-slate-100/80 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-semibold text-[#B91C1C]">02. Dual-Leg Architecture</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {t(lang, 'dualLegTitle')}
            </h2>
            <p className="text-sm text-slate-600">
              Group 1 represents the 40% Weaker Leg and Group 2 represents the 60% Stronger Leg for rank progression, with a minimum Individual activation requirement of 200 BV. Binary matching commissions operate under separate administrator-configured rules.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1.5">
              <p className="text-xs font-semibold text-slate-500">Individual Base</p>
              <p className="font-mono-num text-2xl font-bold text-[#0B162C]">200 BV Minimum</p>
              <p className="text-xs text-slate-600">
                Required for R-1 Associate activation before dual-leg rank qualification.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1.5">
              <p className="text-xs font-semibold text-slate-500">Group 1 · Left Leg</p>
              <p className="font-mono-num text-2xl font-bold text-[#B91C1C]">40% Weaker Leg</p>
              <p className="text-xs text-slate-600">
                Accumulates downline Business Volume placed in the Left Binary tree.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1.5">
              <p className="text-xs font-semibold text-slate-500">Group 2 · Right Leg</p>
              <p className="font-mono-num text-2xl font-bold text-amber-700">60% Stronger Leg</p>
              <p className="text-xs text-slate-600">
                Accumulates downline Business Volume placed in the Right Binary tree.
              </p>
            </div>
          </div>

          <DualLegCalculator />
        </div>
      </section>

      {/* 4. Ten Income Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-semibold text-[#B91C1C]">03. Compensation &amp; Recognition Structure</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {t(lang, 'tenIncomesTitle')}
          </h2>
          <p className="text-sm text-slate-600">
            Select any category to inspect eligibility, applicable conditions, and calculation methodology. Projected figures are never presented as guaranteed income.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {TEN_INCOME_CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between space-y-4 hover:border-[#0B162C] transition-colors"
            >
              <div className="space-y-2">
                <p className="font-mono-num text-xs font-semibold text-[#B91C1C]">
                  {String(cat.id).padStart(2, '0')}
                </p>
                <h3 className="font-display text-sm font-bold text-slate-900 leading-snug">
                  {lang === 'bn' ? cat.titleBn : cat.titleEn}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {lang === 'bn' ? cat.summaryBn : cat.summaryEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIncome(cat)}
                className="text-left text-xs font-semibold text-[#0B162C] hover:text-[#B91C1C] inline-flex items-center gap-1"
              >
                <span>View Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Official WVDH 18 Rank Career & Reward Matrix */}
      <section className="bg-[#0B162C] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-2 max-w-3xl">
              <p className="text-xs font-semibold text-amber-300">
                04. Official Career Matrix · WDH/PROSP/2026-v3
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {t(lang, 'rankMatrixTitle')}
              </h2>
              <p className="text-sm text-slate-300">{t(lang, 'rankMatrixSub')}</p>
            </div>
            <div className="text-xs px-3 py-2 rounded bg-white/5 border border-white/10 text-amber-200">
              {allRanksVerified
                ? 'Administrator Verified Matrix'
                : 'Proposed Plan Information · Subject to Admin Verification'}
            </div>
          </div>

          {/* Desktop 18 Rank Table */}
          <div className="hidden lg:block overflow-x-auto bg-white text-slate-900 rounded-lg border border-slate-200">
            <table className="w-full text-xs">
              <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3 text-left font-semibold">Rank</th>
                  <th className="py-3 px-3 text-left font-semibold">Title</th>
                  <th className="py-3 px-3 text-right font-semibold">Total BV</th>
                  <th className="py-3 px-3 text-right font-semibold">Weaker G1 (40%)</th>
                  <th className="py-3 px-3 text-right font-semibold">Stronger G2 (60%)</th>
                  <th className="py-3 px-3 text-right font-semibold">RSA Compensation</th>
                  <th className="py-3 px-3 text-left font-semibold">Tour and Promotions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {ranks.map((r) => (
                  <tr key={r.rank_code} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono-num font-bold text-[#B91C1C]">
                      {r.rank_code}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {lang === 'bn' ? `${r.title} (${r.title_bn})` : r.title}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num">
                      {r.total_bv.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num">{r.weaker_g1_label}</td>
                    <td className="py-2.5 px-3 text-right font-mono-num">{r.stronger_g2_label}</td>
                    <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-[#0B162C]">
                      {r.rsa_compensation_text}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {lang === 'bn' ? r.tour_promotions_bn : r.tour_promotions}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Rank Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
            {ranks.map((r) => (
              <div key={r.rank_code} className="bg-white text-slate-900 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-xs font-bold text-[#B91C1C]">
                    {r.rank_code}
                  </span>
                  <span className="font-mono-num text-xs font-bold text-[#0B162C]">
                    {r.rsa_compensation_text}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {lang === 'bn' ? r.title_bn : r.title}
                </h3>
                <div className="grid grid-cols-3 gap-2 text-[11px] font-mono-num bg-slate-50 p-2 rounded">
                  <div>
                    <span className="block text-slate-500">Total BV</span>
                    <span className="font-semibold">{r.total_bv.toLocaleString('en-IN')}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500">G1 (40%)</span>
                    <span className="font-semibold">{r.weaker_g1_label}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500">G2 (60%)</span>
                    <span className="font-semibold">{r.stronger_g2_label}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600">
                  {lang === 'bn' ? r.tour_promotions_bn : r.tour_promotions}
                </p>
              </div>
            ))}
          </div>

          {/* Rank Comparison & Admin Verification Flags */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white/5 border border-white/10 rounded-lg p-5 space-y-4">
              <h3 className="font-display text-base font-bold text-white">Rank Comparison</h3>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={compareLeft}
                  onChange={(e) => setCompareLeft(e.target.value)}
                  className="px-3 py-2 rounded bg-[#081021] border border-white/20 text-xs text-white"
                >
                  {ranks.map((r) => (
                    <option key={r.rank_code} value={r.rank_code}>
                      {r.rank_code} · {r.title}
                    </option>
                  ))}
                </select>
                <select
                  value={compareRight}
                  onChange={(e) => setCompareRight(e.target.value)}
                  className="px-3 py-2 rounded bg-[#081021] border border-white/20 text-xs text-white"
                >
                  {ranks.map((r) => (
                    <option key={r.rank_code} value={r.rank_code}>
                      {r.rank_code} · {r.title}
                    </option>
                  ))}
                </select>
              </div>
              {rankA && rankB && (
                <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-white/10">
                  <div className="space-y-1">
                    <p className="font-semibold text-amber-300">
                      {rankA.rank_code} {rankA.title}
                    </p>
                    <p className="font-mono-num">Total: {rankA.total_bv.toLocaleString('en-IN')} BV</p>
                    <p className="font-mono-num">RSA: {rankA.rsa_compensation_text}</p>
                    <p className="text-slate-300">{rankA.tour_promotions}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-amber-300">
                      {rankB.rank_code} {rankB.title}
                    </p>
                    <p className="font-mono-num">Total: {rankB.total_bv.toLocaleString('en-IN')} BV</p>
                    <p className="font-mono-num">RSA: {rankB.rsa_compensation_text}</p>
                    <p className="text-slate-300">{rankB.tour_promotions}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-white/5 border border-white/10 rounded-lg p-5 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <h3 className="font-display text-base font-bold text-white">
                  Rank Matrix Administrator Verification Status
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {verificationFlags.map((flag) => (
                  <div
                    key={flag.flag_key}
                    className="p-2.5 rounded bg-[#081021] border border-white/10 flex items-start gap-2"
                  >
                    {flag.is_verified ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-semibold text-white">{flag.title}</p>
                      <p className="text-[11px] text-slate-400">
                        {flag.is_verified ? 'Admin Verified' : 'Pending Admin Verification'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Thirteen Tour Rewards Portal */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-semibold text-[#B91C1C]">05. Domestic &amp; Global Travel</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {t(lang, 'toursTitle')}
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Travel benefits remain subject to verified corporate policy &amp; rank eligibility.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tours.map((tour) => (
            <div
              key={tour.id}
              className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-44 bg-[#0B162C] relative overflow-hidden">
                  {tour.image_url ? (
                    <img
                      src={tour.image_url}
                      alt={tour.destination}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0B162C] via-[#172B53] to-[#291720] p-5 flex flex-col justify-between text-white">
                      <div className="flex items-center justify-between text-xs text-amber-300">
                        <span className="font-mono-num">TOUR {String(tour.sort_order).padStart(2, '0')}</span>
                        <Compass className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-display text-xl font-bold">
                          {lang === 'bn' ? tour.destination_bn : tour.destination}
                        </p>
                        <p className="text-xs text-slate-300 mt-0.5">{tour.duration}</p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#B91C1C]">{tour.rank_eligibility}</span>
                    <span className="font-mono-num text-slate-500">
                      {tour.required_bv.toLocaleString('en-IN')} BV
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {tour.sort_order}. {lang === 'bn' ? tour.destination_bn : tour.destination}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === 'bn' ? tour.itinerary_bn : tour.itinerary}
                  </p>
                </div>
              </div>
              <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between gap-2">
                <span>{tour.duration}</span>
                <span className="font-medium text-amber-800">{tour.reward_status}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Video Advertising, Registration & Brochure CTA */}
      <section className="bg-slate-100 border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <PlayCircle className="w-6 h-6 text-[#B91C1C]" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              Video Advertisement Portal
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Proposed reference: 30,000 eligible verified views = 1 BV. All rewards depend strictly on genuine verified viewing events and applicable Google/AdMob policy authorization.
            </p>
            <button
              type="button"
              onClick={() => navigate('video')}
              className="text-xs font-semibold text-[#0B162C] hover:text-[#B91C1C] inline-flex items-center gap-1"
            >
              <span>Open Video Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <FileText className="w-6 h-6 text-[#0B162C]" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              Bilingual Business Brochure
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Read and export the complete English &amp; Bengali WVDH Business Prospectus (WDH/PROSP/2026-v3) with the 18-Rank Matrix, 13 Tours, and Nominee Safeguard details.
            </p>
            <button
              type="button"
              onClick={() => navigate('brochure')}
              className="text-xs font-semibold text-[#0B162C] hover:text-[#B91C1C] inline-flex items-center gap-1"
            >
              <span>Read &amp; Print Brochure</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-[#0B162C] text-white rounded-lg p-6 space-y-4">
            <p className="text-xs font-semibold text-amber-300">Zero Joining Fee · 5-Step Onboarding</p>
            <h3 className="font-display text-lg font-bold text-white">
              Start Your Member Registration
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Helpline: +91 7098607404 · Toll-Free: 1800-889-9322 · Email: support@dreaminhand.in
            </p>
            <button
              type="button"
              onClick={() => navigate('join')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold rounded transition-colors"
            >
              <span>Begin 5-Step Registration</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Income Category Details Modal */}
      {selectedIncome && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3">
              <div>
                <p className="font-mono-num text-xs font-semibold text-[#B91C1C]">
                  Category {String(selectedIncome.id).padStart(2, '0')}
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {lang === 'bn' ? selectedIncome.titleBn : selectedIncome.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIncome(null)}
                className="p-1.5 rounded text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <div>
                <p className="font-semibold text-slate-900">Description</p>
                <p>{lang === 'bn' ? selectedIncome.summaryBn : selectedIncome.summaryEn}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Eligibility</p>
                <p>{lang === 'bn' ? selectedIncome.eligibilityBn : selectedIncome.eligibilityEn}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Applicable Conditions</p>
                <p>{lang === 'bn' ? selectedIncome.conditionsBn : selectedIncome.conditionsEn}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Calculation Method</p>
                <p className="font-mono-num bg-slate-50 p-2 rounded border border-slate-200 mt-1">
                  {lang === 'bn' ? selectedIncome.calculationBn : selectedIncome.calculationEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
