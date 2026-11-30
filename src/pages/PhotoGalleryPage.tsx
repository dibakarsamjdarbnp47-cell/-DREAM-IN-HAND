import React from 'react';

const GALLERY_ITEMS = [
  {
    src: '/src/assets/images/hero_corporate_enterprise_1795950545213.jpg',
    title: 'Corporate Headquarters — New Delhi',
    category: 'Corporate Architecture',
    caption: 'Barakhamba Road, Connaught Place, New Delhi - 110001',
  },
  {
    src: '/assets/aistudio/IMG-20261127-WA0036_b9fb8d3d.jpg',
    title: 'Official WVDH Brand Emblem',
    category: 'Corporate Identity',
    caption: 'WATCH VIDEO, DREAM IN HAND PVT. LTD.',
    contain: true,
  },
  {
    src: '/src/assets/images/product_executive_package_1795950545311.jpg',
    title: 'Executive Business Starter Kit',
    category: 'Product Portfolio',
    caption: 'Corporate onboarding kit and printed prospectus edition',
  },
  {
    src: '/src/assets/images/product_nutrition_wellness_1795950545115.jpg',
    title: 'Nura Daily Botanical Wellness',
    category: 'Nutrition & Wellness',
    caption: 'Daily herbal nutrition consumer line',
  },
  {
    src: '/src/assets/images/product_personal_care_1795950545806.jpg',
    title: 'Aura Botanical Hygiene Set',
    category: 'Personal Care & Hygiene',
    caption: 'Four-piece daily botanical care collection',
  },
  {
    src: '/src/assets/images/tour_international_showcase_1795950546538.jpg',
    title: 'Switzerland Alpine Wonderland (10th Tour · R-15 Mercury)',
    category: 'International Tour Matrix',
    caption: '6 Nights / 7 Days Alpine executive recognition tour',
  },
];

export const PhotoGalleryPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold text-[#B91C1C]">Corporate Visual Archive</p>
        <h1 className="font-display text-3xl font-bold text-slate-900">
          WVDH Photo &amp; Brand Gallery
        </h1>
        <p className="text-sm text-slate-600">
          Official corporate headquarters, consumer product portfolio, and international tour destination visuals.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {GALLERY_ITEMS.map((item) => (
          <div
            key={item.title}
            className="bg-white border border-slate-200 rounded-lg overflow-hidden"
          >
            <div className={`aspect-[4/3] overflow-hidden ${item.contain ? 'bg-white p-4' : 'bg-slate-100'}`}>
              <img
                src={item.src}
                alt={item.title}
                referrerPolicy="no-referrer"
                className={`w-full h-full ${item.contain ? 'object-contain' : 'object-cover'}`}
              />
            </div>
            <div className="p-5 space-y-1.5">
              <p className="text-xs text-[#B91C1C] font-semibold">{item.category}</p>
              <h2 className="font-display text-base font-bold text-slate-900">{item.title}</h2>
              <p className="text-xs text-slate-600">{item.caption}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
