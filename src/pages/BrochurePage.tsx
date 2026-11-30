import React from 'react';
import { Globe, Printer } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { TEN_INCOME_CATEGORIES } from '../i18n/translations.ts';

export const BrochurePage: React.FC = () => {
  const { lang, setLang, ranks, tours, products, settings } = useApp();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-lg p-4">
        <div>
          <p className="text-xs font-semibold text-[#B91C1C]">
            Official Digital Business Prospectus · {settings.prospectus_code || 'WDH/PROSP/2026-v3'}
          </p>
          <h1 className="font-display text-lg font-bold text-slate-900">
            {lang === 'bn'
              ? 'ডিজিটাল বিজনেস ব্রোশিওর (বাংলা ও ইংরেজি)'
              : 'Digital Business Brochure (English & Bengali)'}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 rounded text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Globe className="w-4 h-4" />
            <span>{lang === 'en' ? 'বাংলা ব্রোশিওর' : 'English Brochure'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B162C] text-white rounded text-xs font-semibold hover:bg-[#16274a]"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Export PDF / Print</span>
          </button>
        </div>
      </div>

      {/* Printable Brochure Document */}
      <article className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
        {/* Cover Header */}
        <div className="bg-[#0B162C] text-white p-8 sm:p-10 space-y-4">
          <div className="flex items-center gap-4">
            <img
              src="/assets/aistudio/IMG-20261127-WA0036_b9fb8d3d.jpg"
              alt="WVDH Official Emblem"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full bg-white object-contain p-1 border border-amber-400/60 shrink-0"
            />
            <div>
              <p className="text-xs font-mono-num text-amber-300">
                {settings.prospectus_code || 'WDH/PROSP/2026-v3'} · 100% ZERO JOINING FEE
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                WATCH VIDEO, DREAM IN HAND PVT. LTD. (WVDH)
              </h2>
              <p className="text-sm text-amber-200">Empowering India&apos;s Digital Entrepreneurs</p>
            </div>
          </div>
          <p className="text-sm text-slate-200">
            ভারতের প্রথম ডুয়েল-লেগ ডিজিটাল ভিডিও অ্যাড ও কনজিউমার ডিরেক্ট সেলিং প্রতিষ্ঠান।
          </p>
        </div>

        <div className="p-6 sm:p-10 space-y-10 text-sm text-slate-700">
          {/* 1-3 Intro, Business Concept & Dual-Leg */}
          <section className="space-y-3 print-avoid-break">
            <h3 className="font-display text-xl font-bold text-[#0B162C] border-b border-slate-200 pb-2">
              {lang === 'bn'
                ? '১. পরিচিতি, ব্যবসায়িক ধারণা ও ৪০:৬০ ডুয়াল-লেগ কাঠামো'
                : '01. Company Introduction, Concept & 40:60 Dual-Leg Architecture'}
            </h3>
            <p className="leading-relaxed">
              {lang === 'bn'
                ? 'WVDH একটি শূন্য-জয়েনিং-ফি ভিত্তিক কনজিউমার ডিরেক্ট সেলিং এবং যাচাইকৃত ডিজিটাল ভিডিও অ্যাড প্ল্যাটফর্ম। R-1 অ্যাসোসিয়েট সক্রিয়করণের জন্য ন্যূনতম ২০০ ইন্ডিভিজুয়াল BV প্রয়োজন। র‍্যাঙ্ক যোগ্যতা নির্ধারণে গ্রুপ ১ (৪০% উইকার লেগ) এবং গ্রুপ ২ (৬০% স্ট্রঙ্গার লেগ) অনুপাত ব্যবহৃত হয় এবং বাইনারি ম্যাচিং বোনাস অ্যাডমিন-নির্ধারিত পৃথক নিয়মে পরিচালিত হয়।'
                : 'WVDH operates on a 100% Zero Joining Fee consumer direct-selling model combined with verified digital video engagement. Associate activation (R-1) requires 200 Individual BV. Rank qualification follows a 40% Weaker Leg (Group 1) to 60% Stronger Leg (Group 2) volume ratio, while binary matching commissions operate under separate administrator-configured rules.'}
            </p>
          </section>

          {/* 4. Ten Income Categories */}
          <section className="space-y-3 print-avoid-break">
            <h3 className="font-display text-xl font-bold text-[#0B162C] border-b border-slate-200 pb-2">
              {lang === 'bn' ? '২. ১০টি আয় ও স্বীকৃতি বিভাগ' : '02. Ten Income & Recognition Categories'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {TEN_INCOME_CATEGORIES.map((c) => (
                <div key={c.id} className="p-3 rounded border border-slate-200 bg-slate-50">
                  <p className="font-bold text-slate-900">
                    {c.id}. {lang === 'bn' ? c.titleBn : c.titleEn}
                  </p>
                  <p className="text-slate-600 mt-1">{lang === 'bn' ? c.summaryBn : c.summaryEn}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Complete 18 Rank Matrix */}
          <section className="space-y-3 print-break-before">
            <h3 className="font-display text-xl font-bold text-[#0B162C] border-b border-slate-200 pb-2">
              {lang === 'bn'
                ? '৩. সম্পূর্ণ ১৮ র‍্যাঙ্ক ক্যারিয়ার ও রিওয়ার্ড ম্যাট্রিক্স'
                : '03. Complete 18 Rank Career & Reward Matrix'}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-[11px] border border-slate-200">
                <thead className="bg-slate-100 text-slate-800">
                  <tr>
                    <th className="p-2 text-left border-b">Rank</th>
                    <th className="p-2 text-left border-b">Title</th>
                    <th className="p-2 text-right border-b">Total BV</th>
                    <th className="p-2 text-right border-b">Weaker G1 (40%)</th>
                    <th className="p-2 text-right border-b">Stronger G2 (60%)</th>
                    <th className="p-2 text-right border-b">RSA Compensation</th>
                    <th className="p-2 text-left border-b">Tour and Promotions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {ranks.map((r) => (
                    <tr key={r.rank_code}>
                      <td className="p-2 font-mono-num font-bold text-[#B91C1C]">{r.rank_code}</td>
                      <td className="p-2 font-semibold">{lang === 'bn' ? r.title_bn : r.title}</td>
                      <td className="p-2 text-right font-mono-num">
                        {r.total_bv.toLocaleString('en-IN')}
                      </td>
                      <td className="p-2 text-right font-mono-num">{r.weaker_g1_label}</td>
                      <td className="p-2 text-right font-mono-num">{r.stronger_g2_label}</td>
                      <td className="p-2 text-right font-mono-num font-semibold">
                        {r.rsa_compensation_text}
                      </td>
                      <td className="p-2">
                        {lang === 'bn' ? r.tour_promotions_bn : r.tour_promotions}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 6-7 Products & BV Calculation */}
          <section className="space-y-3 print-avoid-break">
            <h3 className="font-display text-xl font-bold text-[#0B162C] border-b border-slate-200 pb-2">
              {lang === 'bn'
                ? '৪. প্রোডাক্ট পোর্টফোলিও ও ভিডিও BV গণনা'
                : '04. Product Portfolio & Video BV Calculation'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {products.map((p) => (
                <div key={p.id} className="p-3 rounded border border-slate-200 flex justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-900">{lang === 'bn' ? p.name_bn : p.name}</p>
                    <p className="text-slate-500">{p.category}</p>
                  </div>
                  <div className="text-right font-mono-num shrink-0">
                    <p>MRP ₹{p.mrp} · DP ₹{p.distributor_price}</p>
                    <p className="text-[#B91C1C] font-semibold">{p.bv} BV</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-600">
              Proposed Video BV Reference: {Number(settings.video_views_per_bv || 30000).toLocaleString('en-IN')} eligible verified views = 1 BV. Google/AdMob rewards remain disabled unless expressly permitted by policy.
            </p>
          </section>

          {/* 8. Thirteen Tour Rewards */}
          <section className="space-y-3 print-avoid-break">
            <h3 className="font-display text-xl font-bold text-[#0B162C] border-b border-slate-200 pb-2">
              {lang === 'bn' ? '৫. ১৩টি ট্যুর রিওয়ার্ড' : '05. Thirteen Tour Rewards'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {tours.map((tr) => (
                <div key={tr.id} className="p-2.5 rounded border border-slate-200 flex justify-between">
                  <span className="font-semibold">
                    {tr.sort_order}. {lang === 'bn' ? tr.destination_bn : tr.destination}
                  </span>
                  <span className="font-mono-num text-slate-500">
                    {tr.rank_eligibility} · {tr.duration}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 9-11 Nominee Security, Legal & Contact */}
          <section className="space-y-3 print-avoid-break bg-slate-50 p-5 rounded border border-slate-200 text-xs">
            <h3 className="font-display text-base font-bold text-[#0B162C]">
              {lang === 'bn'
                ? '৬. নমিনি সুরক্ষা পরিকল্পনা, আইনি তথ্য ও যোগাযোগ'
                : '06. Nominee Security Scheme, Legal Disclaimers & Contact Details'}
            </h3>
            <p>
              <strong>Nominee Safeguard Scheme:</strong> Proposed rank-wise safeguard tiers begin at R-7 Topaz (₹4,000/month) up to R-18 Universal Crown Ambassador (₹25,000/month Lifetime Nominee Pension), subject to written corporate scheme verification by Administrator. Not an insurance product unless legally authorized.
            </p>
            <p>
              <strong>Legal Registry:</strong> MCA CIN: U74999DL2021PTC389210 · ISO 9001:2020 · Direct Selling Rules 2021 (Marked Pending Verification until supporting documents are approved).
            </p>
            <p className="font-mono-num">
              Corporate HQ: Barakhamba Road, Connaught Place, New Delhi - 110001 · Helpline: +91 7098607404 · Toll-Free: 1800-889-9322 · support@dreaminhand.in
            </p>
          </section>
        </div>
      </article>
    </div>
  );
};
