import React from 'react';
import { AlertTriangle, Building2, CheckCircle2, FileCheck2, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export const AboutPage: React.FC = () => {
  const { settings } = useApp();

  const legalDocs = [
    {
      label: 'MCA Corporate Identification Number',
      ref: 'U74999DL2021PTC389210',
      verified: settings.mca_cin_verified === 'verified',
    },
    {
      label: 'Quality Management System',
      ref: 'ISO 9001:2020 Certified',
      verified: settings.iso_verified === 'verified',
    },
    {
      label: 'Consumer Protection (Direct Selling) Rules, 2021',
      ref: 'Compliance Framework Declaration',
      verified: settings.ds_rules_verified === 'verified',
    },
    {
      label: 'Official Business Prospectus',
      ref: settings.prospectus_code || 'WDH/PROSP/2026-v3',
      verified: settings.legal_documents_status === 'verified',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      {/* Intro */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-semibold text-[#B91C1C]">Corporate Profile</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            WATCH VIDEO, DREAM IN HAND PVT. LTD.
          </h1>
          <p className="text-base font-medium text-[#0B162C]">
            Empowering India&apos;s Digital Entrepreneurs
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            ভারতের প্রথম ডুয়েল-লেগ ডিজিটাল ভিডিও অ্যাড ও কনজিউমার ডিরেক্ট সেলিং প্রতিষ্ঠান।
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            WVDH combines consumer direct-selling product distribution with structured digital video learning and engagement. All distributor enrollment carries a 100% Zero Joining Fee policy, and all network Business Volume is tied to verifiable consumer orders and approved video engagement metrics.
          </p>
        </div>
        <div className="lg:col-span-5">
          <img
            src="/src/assets/images/hero_corporate_enterprise_1795950545213.jpg"
            alt="WVDH New Delhi Corporate Headquarters"
            referrerPolicy="no-referrer"
            className="w-full h-full min-h-[240px] object-cover rounded-lg border border-slate-200"
          />
        </div>
      </div>

      {/* Vision 2030, Mission, Business Model, Philosophy */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B162C]">Vision 2030</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            To build India&apos;s most transparent, audit-ready fuel-less digital entrepreneurship and consumer direct-selling ecosystem across every district by 2030.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B162C]">Corporate Mission</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Provide accessible consumer essentials, verifiable digital media engagement, zero-fee entry, and clear dual-leg progression rules backed by disciplined ERP accounting.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B162C]">Dual-Leg Business Model</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Operates on a Group 1 (40% Weaker Leg) and Group 2 (60% Stronger Leg) rank progression architecture with an R-1 Associate minimum of 200 Individual BV, while maintaining separate administrator-governed binary matching rules.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B162C]">Corporate Philosophy &amp; Leadership</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Governed by verifiable audit trails, encrypted KYC protection, consumer-first retail availability without mandatory network enrollment, and transparent disclosure of pending vs verified terms.
          </p>
        </div>
      </div>

      {/* Product Portfolio & Leadership Governance */}
      <div className="bg-[#0B162C] text-white rounded-lg p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <Building2 className="w-6 h-6 text-amber-400" />
          <h3 className="font-display text-base font-bold">Corporate Governance</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Headquartered at Barakhamba Road, Connaught Place, New Delhi - 110001 with dedicated Super Admin, Admin, and Regional Manager oversight tiers.
          </p>
        </div>
        <div className="space-y-2">
          <Shield className="w-6 h-6 text-amber-400" />
          <h3 className="font-display text-base font-bold">Consumer-First Portfolio</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Five product lines covering Executive Business Packages, Daily Nutrition &amp; Wellness, Personal Care &amp; Hygiene, Essential Lifestyle Products, and Daily Video AdMob Media Suites.
          </p>
        </div>
        <div className="space-y-2">
          <FileCheck2 className="w-6 h-6 text-amber-400" />
          <h3 className="font-display text-base font-bold">Policy Transparency</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            All legal certificates, tour policies, and rank compensation rules remain explicitly marked until supporting documentation is verified by the Administrator.
          </p>
        </div>
      </div>

      {/* Legal Documents Status */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Legal &amp; Certification Registry
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {legalDocs.map((doc) => (
            <div
              key={doc.label}
              className="p-4 rounded border border-slate-200 flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500">{doc.label}</p>
                <p className="font-mono-num text-sm font-bold text-slate-900 mt-0.5">{doc.ref}</p>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  doc.verified ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {doc.verified ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Verified
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4" />
                    Pending Verification
                  </>
                )}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
