import React from 'react';
import { Globe, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ORDERED_NAV_ITEMS } from '../i18n/translations.ts';

export const Footer: React.FC = () => {
  const { lang, setLang, navigate, settings } = useApp();

  const helpline = settings.helpline || '+91 7098607404';
  const tollFree = settings.toll_free || '1800-889-9322';
  const email = settings.support_email || 'support@dreaminhand.in';
  const hq = settings.corporate_hq || 'Barakhamba Road, Connaught Place, New Delhi - 110001';
  const whatsapp = settings.whatsapp_number || '917098607404';

  return (
    <footer className="no-print bg-[#0B162C] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/IMG-20261127-WA0036_b9fb8d3d.jpg"
              alt="WVDH Emblem"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full bg-white object-contain p-0.5 border border-amber-500/60 shrink-0"
            />
            <div>
              <p className="font-display text-base font-bold text-white">
                WATCH VIDEO, DREAM IN HAND PVT. LTD.
              </p>
              <p className="text-xs text-amber-300">Empowering India&apos;s Digital Entrepreneurs</p>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            ভারতের প্রথম ডুয়েল-লেগ ডিজিটাল ভিডিও অ্যাড ও কনজিউমার ডিরেক্ট সেলিং প্রতিষ্ঠান।
          </p>

          <div className="text-xs text-slate-400 space-y-1.5 pt-2">
            <p>
              MCA CIN: U74999DL2021PTC389210 · ISO 9001:2020 · Direct Selling Rules 2021
              <span className="text-amber-300 ml-1.5">
                ({settings.legal_documents_status === 'verified' ? 'Verified' : 'Pending Verification'})
              </span>
            </p>
            <p>Prospectus: {settings.prospectus_code || 'WDH/PROSP/2026-v3'} · 100% Zero Joining Fee</p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-white/20 text-xs font-medium text-white hover:border-amber-400 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <span>{lang === 'en' ? 'Switch Language: বাংলা' : 'Switch Language: English'}</span>
            </button>
          </div>
        </div>

        <div className="md:col-span-4 space-y-3">
          <h3 className="font-display text-sm font-semibold text-white">
            {lang === 'bn' ? 'পোর্টাল নেভিগেশন (১–১৪)' : 'Portal Directory (1–14)'}
          </h3>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            {ORDERED_NAV_ITEMS.map((item, index) => (
              <button
                key={item.page}
                type="button"
                onClick={() => navigate(item.page)}
                className="text-left text-slate-300 hover:text-amber-300 transition-colors whitespace-nowrap truncate"
              >
                <span className="font-mono-num text-slate-500 mr-1">{index + 1}.</span>
                {lang === 'bn' ? item.bn : item.en}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-3 space-y-3 text-xs">
          <h3 className="font-display text-sm font-semibold text-white">
            {lang === 'bn' ? 'কর্পোরেট সহায়তা' : 'Corporate Helpdesk'}
          </h3>
          <div className="space-y-2.5 text-slate-300">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{hq}</span>
            </p>
            <p className="flex items-center gap-2 font-mono-num">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Helpline: {helpline}</span>
            </p>
            <p className="flex items-center gap-2 font-mono-num">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Toll-Free: {tollFree}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{email}</span>
            </p>
            <a
              href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 mt-1 px-3 py-2 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Support</span>
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 px-4 sm:px-6 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} WATCH VIDEO, DREAM IN HAND PVT. LTD. All rights reserved.</p>
          <p>
            Proposed plan figures are subject to administrator verification and approved company terms. No income is guaranteed.
          </p>
        </div>
      </div>
    </footer>
  );
};
