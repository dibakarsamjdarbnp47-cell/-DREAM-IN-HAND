import { db } from './db.ts';

export const OFFICIAL_18_RANKS = [
  {
    rank_code: 'R-1',
    rank_order: 1,
    title: 'Associate',
    title_bn: 'অ্যাসোসিয়েট',
    total_bv: 200,
    weaker_g1_bv: 0,
    stronger_g2_bv: 0,
    weaker_g1_label: 'Individual BV',
    stronger_g2_label: '—',
    rsa_compensation_text: '—',
    rsa_amount_numeric: 0,
    is_monthly: 0,
    tour_promotions: 'ID Activation + Welcome Kit',
    tour_promotions_bn: 'আইডি অ্যাক্টিভেশন + ওয়েলকাম কিট',
  },
  {
    rank_code: 'R-2',
    rank_order: 2,
    title: 'Bronze',
    title_bn: 'ব্রোঞ্জ',
    total_bv: 4000,
    weaker_g1_bv: 1600,
    stronger_g2_bv: 2400,
    weaker_g1_label: '1,600',
    stronger_g2_label: '2,400',
    rsa_compensation_text: '₹7,000',
    rsa_amount_numeric: 7000,
    is_monthly: 0,
    tour_promotions: 'Bronze Pin & Certificate',
    tour_promotions_bn: 'ব্রোঞ্জ পিন ও সার্টিফিকেট',
  },
  {
    rank_code: 'R-3',
    rank_order: 3,
    title: 'Silver',
    title_bn: 'সিলভার',
    total_bv: 10000,
    weaker_g1_bv: 4000,
    stronger_g2_bv: 6000,
    weaker_g1_label: '4,000',
    stronger_g2_label: '6,000',
    rsa_compensation_text: '₹9,000',
    rsa_amount_numeric: 9000,
    is_monthly: 0,
    tour_promotions: 'Silver Executive Trophy',
    tour_promotions_bn: 'সিলভার এক্সিকিউটিভ ট্রফি',
  },
  {
    rank_code: 'R-4',
    rank_order: 4,
    title: 'Gold',
    title_bn: 'গোল্ড',
    total_bv: 20000,
    weaker_g1_bv: 8000,
    stronger_g2_bv: 12000,
    weaker_g1_label: '8,000',
    stronger_g2_label: '12,000',
    rsa_compensation_text: '₹34,000',
    rsa_amount_numeric: 34000,
    is_monthly: 0,
    tour_promotions: '1st Tour: Goa / Manali (3N/4D) Domestic',
    tour_promotions_bn: '১ম ট্যুর: গোয়া / মানালি (৩ রাত / ৪ দিন) ডোমেস্টিক',
  },
  {
    rank_code: 'R-5',
    rank_order: 5,
    title: 'Platinum',
    title_bn: 'প্ল্যাটিনাম',
    total_bv: 40000,
    weaker_g1_bv: 16000,
    stronger_g2_bv: 24000,
    weaker_g1_label: '16,000',
    stronger_g2_label: '24,000',
    rsa_compensation_text: '₹34,000',
    rsa_amount_numeric: 34000,
    is_monthly: 0,
    tour_promotions: 'Executive Tablet / Digital Gadget Fund',
    tour_promotions_bn: 'এক্সিকিউটিভ ট্যাবলেট / ডিজিটাল গ্যাজেট ফান্ড',
  },
  {
    rank_code: 'R-6',
    rank_order: 6,
    title: 'Coral',
    title_bn: 'কোরাল',
    total_bv: 60000,
    weaker_g1_bv: 24000,
    stronger_g2_bv: 36000,
    weaker_g1_label: '24,000',
    stronger_g2_label: '36,000',
    rsa_compensation_text: '₹82,000',
    rsa_amount_numeric: 82000,
    is_monthly: 0,
    tour_promotions: '2nd Tour: Thailand Pattaya (4N/5D)',
    tour_promotions_bn: '২য় ট্যুর: থাইল্যান্ড পাতায়া (৪ রাত / ৫ দিন)',
  },
  {
    rank_code: 'R-7',
    rank_order: 7,
    title: 'Topaz',
    title_bn: 'টোপাজ',
    total_bv: 120000,
    weaker_g1_bv: 48000,
    stronger_g2_bv: 72000,
    weaker_g1_label: '48,000',
    stronger_g2_label: '72,000',
    rsa_compensation_text: '₹1,18,000',
    rsa_amount_numeric: 118000,
    is_monthly: 0,
    tour_promotions: '₹4,000/month Nominee Accidental Safeguard',
    tour_promotions_bn: '₹৪,০০০/মাস নমিনি অ্যাক্সিডেন্টাল সেফগার্ড',
  },
  {
    rank_code: 'R-8',
    rank_order: 8,
    title: 'Emerald',
    title_bn: 'এমেরাল্ড',
    total_bv: 250000,
    weaker_g1_bv: 100000,
    stronger_g2_bv: 150000,
    weaker_g1_label: '1,00,000',
    stronger_g2_label: '1,50,000',
    rsa_compensation_text: '₹1,32,000',
    rsa_amount_numeric: 132000,
    is_monthly: 0,
    tour_promotions: '3rd Tour: Dubai Desert Safari (4N/5D) + ₹6K Safeguard',
    tour_promotions_bn: '৩য় ট্যুর: দুবাই ডেজার্ট সাফারি (৪ রাত / ৫ দিন) + ₹৬ হাজার সেফগার্ড',
  },
  {
    rank_code: 'R-9',
    rank_order: 9,
    title: 'Ruby',
    title_bn: 'রুবি',
    total_bv: 500000,
    weaker_g1_bv: 200000,
    stronger_g2_bv: 300000,
    weaker_g1_label: '2,00,000',
    stronger_g2_label: '3,00,000',
    rsa_compensation_text: '₹4,17,000',
    rsa_amount_numeric: 417000,
    is_monthly: 0,
    tour_promotions: '4th Tour: Hong Kong & Macau (4N/5D) + ₹10K Safeguard',
    tour_promotions_bn: '৪র্থ ট্যুর: হংকং ও ম্যাকাউ (৪ রাত / ৫ দিন) + ₹১০ হাজার সেফগার্ড',
  },
  {
    rank_code: 'R-10',
    rank_order: 10,
    title: 'Opal',
    title_bn: 'ওপাল',
    total_bv: 1000000,
    weaker_g1_bv: 400000,
    stronger_g2_bv: 600000,
    weaker_g1_label: '4,00,000',
    stronger_g2_label: '6,00,000',
    rsa_compensation_text: '₹5,00,000',
    rsa_amount_numeric: 500000,
    is_monthly: 0,
    tour_promotions: '5th Tour: Maldives Overwater Villa (3N/4D) + ₹15K Safeguard',
    tour_promotions_bn: '৫ম ট্যুর: মালদ্বীপ ওভারওয়াটার ভিলা (৩ রাত / ৪ দিন) + ₹১৫ হাজার সেফগার্ড',
  },
  {
    rank_code: 'R-11',
    rank_order: 11,
    title: 'Diamond',
    title_bn: 'ডায়মন্ড',
    total_bv: 2000000,
    weaker_g1_bv: 800000,
    stronger_g2_bv: 1200000,
    weaker_g1_label: '8,00,000',
    stronger_g2_label: '12,00,000',
    rsa_compensation_text: '₹5,00,000',
    rsa_amount_numeric: 500000,
    is_monthly: 0,
    tour_promotions: '6th Tour: Singapore & Sentosa (4N/5D) + 1% Royalty + ₹25K Safeguard',
    tour_promotions_bn: '৬ষ্ঠ ট্যুর: সিঙ্গাপুর ও সেন্তোসা (৪ রাত / ৫ দিন) + ১% রয়্যালটি + ₹২৫ হাজার সেফগার্ড',
  },
  {
    rank_code: 'R-12',
    rank_order: 12,
    title: 'Double Diamond',
    title_bn: 'ডাবল ডায়মন্ড',
    total_bv: 4000000,
    weaker_g1_bv: 1600000,
    stronger_g2_bv: 2400000,
    weaker_g1_label: '16,00,000',
    stronger_g2_label: '24,00,000',
    rsa_compensation_text: '₹8,50,000',
    rsa_amount_numeric: 850000,
    is_monthly: 0,
    tour_promotions: '7th Tour: China Great Wall & Shanghai (5N/6D) + Car Fund',
    tour_promotions_bn: '৭ম ট্যুর: চায়না গ্রেট ওয়াল ও সাংহাই (৫ রাত / ৬ দিন) + কার ফান্ড',
  },
  {
    rank_code: 'R-13',
    rank_order: 13,
    title: 'Triple Diamond',
    title_bn: 'ট্রিপল ডায়মন্ড',
    total_bv: 8000000,
    weaker_g1_bv: 3200000,
    stronger_g2_bv: 4800000,
    weaker_g1_label: '32,00,000',
    stronger_g2_label: '48,00,000',
    rsa_compensation_text: '₹10,00,000',
    rsa_amount_numeric: 1000000,
    is_monthly: 0,
    tour_promotions: '8th Tour: Eastern Europe Prague/Budapest (6N/7D)',
    tour_promotions_bn: '৮ম ট্যুর: পূর্ব ইউরোপ প্রাগ / বুদাপেস্ট (৬ রাত / ৭ দিন)',
  },
  {
    rank_code: 'R-14',
    rank_order: 14,
    title: 'Venus',
    title_bn: 'ভেনাস',
    total_bv: 15000000,
    weaker_g1_bv: 6000000,
    stronger_g2_bv: 9000000,
    weaker_g1_label: '60,00,000',
    stronger_g2_label: '90,00,000',
    rsa_compensation_text: '₹40,000/month',
    rsa_amount_numeric: 40000,
    is_monthly: 1,
    tour_promotions: '9th Tour: Russia Moscow & St. Petersburg (6N/7D)',
    tour_promotions_bn: '৯ম ট্যুর: রাশিয়া মস্কো ও সেন্ট পিটার্সবার্গ (৬ রাত / ৭ দিন)',
  },
  {
    rank_code: 'R-15',
    rank_order: 15,
    title: 'Mercury',
    title_bn: 'মার্কারি',
    total_bv: 30000000,
    weaker_g1_bv: 12000000,
    stronger_g2_bv: 18000000,
    weaker_g1_label: '1,20,00,000',
    stronger_g2_label: '1,80,00,000',
    rsa_compensation_text: '₹50,000/month',
    rsa_amount_numeric: 50000,
    is_monthly: 1,
    tour_promotions: '10th Tour: Switzerland Alpine Wonderland (6N/7D)',
    tour_promotions_bn: '১০ম ট্যুর: সুইজারল্যান্ড আল্পাইন ওয়ান্ডারল্যান্ড (৬ রাত / ৭ দিন)',
  },
  {
    rank_code: 'R-16',
    rank_order: 16,
    title: 'Crown',
    title_bn: 'ক্রাউন',
    total_bv: 50000000,
    weaker_g1_bv: 20000000,
    stronger_g2_bv: 30000000,
    weaker_g1_label: '2,00,00,000',
    stronger_g2_label: '3,00,00,000',
    rsa_compensation_text: '₹60,000/month',
    rsa_amount_numeric: 60000,
    is_monthly: 1,
    tour_promotions: '11th Tour: Australia Sydney & Gold Coast (7N/8D) + House Fund',
    tour_promotions_bn: '১১তম ট্যুর: অস্ট্রেলিয়া সিডনি ও গোল্ড কোস্ট (৭ রাত / ৮ দিন) + হাউস ফান্ড',
  },
  {
    rank_code: 'R-17',
    rank_order: 17,
    title: 'Crown Ambassador',
    title_bn: 'ক্রাউন অ্যাম্বাসেডর',
    total_bv: 75000000,
    weaker_g1_bv: 30000000,
    stronger_g2_bv: 45000000,
    weaker_g1_label: '3,00,00,000',
    stronger_g2_label: '4,50,00,000',
    rsa_compensation_text: '₹70,000/month',
    rsa_amount_numeric: 70000,
    is_monthly: 1,
    tour_promotions: '12th Tour: London & UK Royal Tour (7N/8D)',
    tour_promotions_bn: '১২তম ট্যুর: লন্ডন ও ইউকে রয়্যাল ট্যুর (৭ রাত / ৮ দিন)',
  },
  {
    rank_code: 'R-18',
    rank_order: 18,
    title: 'Universal Crown Ambassador',
    title_bn: 'ইউনিভার্সাল ক্রাউন অ্যাম্বাসেডর',
    total_bv: 100000000,
    weaker_g1_bv: 40000000,
    stronger_g2_bv: 60000000,
    weaker_g1_label: '4,00,00,000',
    stronger_g2_label: '6,00,00,000',
    rsa_compensation_text: '₹80,000/month',
    rsa_amount_numeric: 80000,
    is_monthly: 1,
    tour_promotions: '13th Tour: USA Super Tour (10N/11D) + ₹25,000/month Lifetime Nominee Pension',
    tour_promotions_bn: '১৩তম ট্যুর: ইউএসএ সুপার ট্যুর (১০ রাত / ১১ দিন) + ₹২৫,০০০/মাস আজীবন নমিনি পেনশন',
  },
];

const VERIFICATION_FLAGS = [
  {
    flag_key: 'rsa_recurrence_r2_r13',
    title: 'R-2 to R-13 RSA Recurrence Policy',
    description: 'Verify whether R-2 to R-13 RSA amounts (₹7,000 to ₹10,00,000) are one-time milestone payouts or recurring.',
  },
  {
    flag_key: 'monthly_conditionality_r14_r18',
    title: 'R-14 to R-18 Monthly Compensation Conditions',
    description: 'Verify whether R-14 to R-18 monthly compensation (₹40,000/month to ₹80,000/month) requires active BV maintenance.',
  },
  {
    flag_key: 'nominee_pension_written_scheme',
    title: 'Lifetime Nominee Pension Written Scheme',
    description: 'Verify whether the ₹25,000/month Lifetime Nominee Pension at R-18 has an approved written corporate trust scheme.',
  },
  {
    flag_key: 'tour_funding_eligibility',
    title: 'Tour Rewards Funding & Eligibility Policy',
    description: 'Verify whether all 13 domestic & international tours are fully company-funded and document visa/passport eligibility rules.',
  },
  {
    flag_key: 'royalty_car_house_terms',
    title: 'Royalty, Car Fund & House Fund Terms',
    description: 'Verify documented terms for 1% Diamond Global Royalty Pool, R-12 Car Fund, and R-16 House Fund.',
  },
  {
    flag_key: 'ratio_40_60_confirmation',
    title: '40:60 Rank Qualification Ratio Confirmation',
    description: 'Confirm whether 40:60 (Weaker G1 : Stronger G2) is the final qualification ratio for every rank R-2 through R-18.',
  },
];

const OFFICIAL_13_TOURS = [
  {
    sort_order: 1,
    destination: 'Goa / Manali',
    destination_bn: 'গোয়া / মানালি',
    image_url: '',
    rank_eligibility: 'R-4 Gold',
    required_bv: 20000,
    duration: '3 Nights / 4 Days',
    itinerary: 'Day 1: Arrival & Welcome Briefing · Day 2: Coastal / Himalayan Heritage Sightseeing · Day 3: Leadership Recognition Dinner · Day 4: Return Departure.',
    itinerary_bn: 'দিন ১: আগমন ও স্বাগত ব্রিফিং · দিন ২: দর্শনীয় স্থান ভ্রমণ · দিন ৩: লিডারশিপ ডিনার · দিন ৪: প্রস্থান।',
    terms: 'Subject to verified R-4 Gold rank achievement (8,000 G1 / 12,000 G2 BV) and approved company tour policy.',
  },
  {
    sort_order: 2,
    destination: 'Thailand Pattaya',
    destination_bn: 'থাইল্যান্ড পাতায়া',
    image_url: '',
    rank_eligibility: 'R-6 Coral',
    required_bv: 60000,
    duration: '4 Nights / 5 Days',
    itinerary: 'Day 1: Bangkok Arrival & Pattaya Transfer · Day 2: Coral Island Excursion · Day 3: Nong Nooch Cultural Village & Gala · Day 4: Bangkok City Tour · Day 5: Departure.',
    itinerary_bn: 'দিন ১: ব্যাংকক ও পাতায়া · দিন ২: কোরাল আইল্যান্ড · দিন ৩: সাংস্কৃতিক ভ্রমণ ও গালা ডিনার · দিন ৪: ব্যাংকক সিটি ট্যুর · দিন ৫: প্রস্থান।',
    terms: 'Valid passport required. Subject to R-6 Coral qualification and administrator-verified travel policy.',
  },
  {
    sort_order: 3,
    destination: 'Dubai Desert Safari',
    destination_bn: 'দুবাই ডেজার্ট সাফারি',
    image_url: '',
    rank_eligibility: 'R-8 Emerald',
    required_bv: 250000,
    duration: '4 Nights / 5 Days',
    itinerary: 'Day 1: Dubai Arrival & Marina Dhow Cruise · Day 2: City Landmarks & Burj Khalifa Observation · Day 3: Evening Desert Safari & BBQ · Day 4: Abu Dhabi Heritage Tour · Day 5: Departure.',
    itinerary_bn: 'দিন ১: দুবাই মেরিনা ক্রুজ · দিন ২: বুর্জ খলিফা ও সিটি ট্যুর · দিন ৩: ডেজার্ট সাফারি · দিন ৪: আবুধাবি ভ্রমণ · দিন ৫: প্রস্থান।',
    terms: 'Subject to R-8 Emerald qualification (1,00,000 G1 / 1,50,000 G2 BV) and UAE visa approval.',
  },
  {
    sort_order: 4,
    destination: 'Hong Kong & Macau',
    destination_bn: 'হংকং ও ম্যাকাউ',
    image_url: '',
    rank_eligibility: 'R-9 Ruby',
    required_bv: 500000,
    duration: '4 Nights / 5 Days',
    itinerary: 'Day 1: Hong Kong Arrival & Victoria Peak · Day 2: Lantau Island & Harbour Cruise · Day 3: Macau Ferry & Historic Quarter · Day 4: Corporate Leadership Summit · Day 5: Return.',
    itinerary_bn: 'দিন ১: ভিক্টোরিয়া পিক · দিন ২: হারবার ক্রুজ · দিন ৩: ম্যাকাউ হেরিটেজ · দিন ৪: কর্পোরেট সামিট · দিন ৫: প্রত্যাবর্তন।',
    terms: 'Subject to R-9 Ruby qualification and verified international tour disbursement rules.',
  },
  {
    sort_order: 5,
    destination: 'Maldives',
    destination_bn: 'মালদ্বীপ',
    image_url: '',
    rank_eligibility: 'R-10 Opal',
    required_bv: 1000000,
    duration: '3 Nights / 4 Days',
    itinerary: 'Day 1: Malé Arrival & Speedboat Resort Transfer · Day 2: Overwater Villa Leisure & Lagoon Excursion · Day 3: Sunset Yacht Cruise & Executive Dinner · Day 4: Departure.',
    itinerary_bn: 'দিন ১: মালে রিসোর্ট ট্রান্সফার · দিন ২: ওভারওয়াটার ভিলা · দিন ৩: সানসেট ক্রুজ · দিন ৪: প্রস্থান।',
    terms: 'Subject to R-10 Opal qualification (4,00,000 G1 / 6,00,000 G2 BV) and approved tour terms.',
  },
  {
    sort_order: 6,
    destination: 'Singapore & Sentosa',
    destination_bn: 'সিঙ্গাপুর ও সেন্তোসা',
    image_url: '',
    rank_eligibility: 'R-11 Diamond',
    required_bv: 2000000,
    duration: '4 Nights / 5 Days',
    itinerary: 'Day 1: Changi Arrival & Night Safari · Day 2: Gardens by the Bay & Marina Bay · Day 3: Sentosa Island Full-Day Experience · Day 4: Diamond Royalty Convention · Day 5: Departure.',
    itinerary_bn: 'দিন ১: নাইট সাফারি · দিন ২: গার্ডেনস বাই দ্য বে · দিন ৩: সেন্তোসা দ্বীপ · দিন ৪: ডায়মন্ড কনভেনশন · দিন ৫: প্রস্থান।',
    terms: 'Subject to R-11 Diamond qualification and visa clearance.',
  },
  {
    sort_order: 7,
    destination: 'China Great Wall & Shanghai',
    destination_bn: 'চায়না গ্রেট ওয়াল ও সাংহাই',
    image_url: '',
    rank_eligibility: 'R-12 Double Diamond',
    required_bv: 4000000,
    duration: '5 Nights / 6 Days',
    itinerary: 'Day 1: Beijing Arrival · Day 2: Great Wall & Forbidden City · Day 3: High-Speed Rail to Shanghai · Day 4: Bund Waterfront & Pudong · Day 5: Business Excellence Awards · Day 6: Departure.',
    itinerary_bn: 'দিন ১: বেইজিং · দিন ২: গ্রেট ওয়াল · দিন ৩: সাংহাই ট্রেন · দিন ৪: দ্য বান্ড · দিন ৫: অ্যাওয়ার্ড অনুষ্ঠান · দিন ৬: প্রস্থান।',
    terms: 'Subject to R-12 Double Diamond qualification and verified company travel policy.',
  },
  {
    sort_order: 8,
    destination: 'Eastern Europe Prague / Budapest',
    destination_bn: 'পূর্ব ইউরোপ প্রাগ / বুদাপেস্ট',
    image_url: '',
    rank_eligibility: 'R-13 Triple Diamond',
    required_bv: 8000000,
    duration: '6 Nights / 7 Days',
    itinerary: 'Day 1: Prague Arrival · Day 2: Prague Castle & Charles Bridge · Day 3: Vienna Scenic Transit · Day 4: Budapest Parliament & Danube Cruise · Day 5-6: Thermal Heritage & Gala · Day 7: Return.',
    itinerary_bn: 'দিন ১-২: প্রাগ ক্যাসেল · দিন ৩: ভিয়েনা · দিন ৪-৬: বুদাপেস্ট ও দানিয়ুব ক্রুজ · দিন ৭: প্রত্যাবর্তন।',
    terms: 'Schengen visa required. Subject to R-13 Triple Diamond rank verification.',
  },
  {
    sort_order: 9,
    destination: 'Russia Moscow & St. Petersburg',
    destination_bn: 'রাশিয়া মস্কো ও সেন্ট পিটার্সবার্গ',
    image_url: '',
    rank_eligibility: 'R-14 Venus',
    required_bv: 15000000,
    duration: '6 Nights / 7 Days',
    itinerary: 'Day 1: Moscow Arrival · Day 2: Red Square & Kremlin · Day 3: Sapsan Train to St. Petersburg · Day 4: Hermitage Museum · Day 5: Neva River Cruise · Day 6: Executive Forum · Day 7: Departure.',
    itinerary_bn: 'দিন ১-২: মস্কো ও ক্রেমলিন · দিন ৩-৫: সেন্ট পিটার্সবার্গ ও হার্মিটেজ · দিন ৬: ফোরাম · দিন ৭: প্রস্থান।',
    terms: 'Subject to R-14 Venus qualification and approved international itinerary policy.',
  },
  {
    sort_order: 10,
    destination: 'Switzerland Alpine Wonderland',
    destination_bn: 'সুইজারল্যান্ড আল্পাইন ওয়ান্ডারল্যান্ড',
    image_url: '/src/assets/images/tour_international_showcase_1795950546538.jpg',
    rank_eligibility: 'R-15 Mercury',
    required_bv: 30000000,
    duration: '6 Nights / 7 Days',
    itinerary: 'Day 1: Zurich Arrival & Lucerne · Day 2: Mt. Titlis Cable Car · Day 3: Interlaken & Jungfraujoch · Day 4: Lake Geneva & Montreux · Day 5: Bern Heritage Walk · Day 6: Gala Dinner · Day 7: Departure.',
    itinerary_bn: 'দিন ১: জুরিখ ও লুসার্ন · দিন ২: মাউন্ট টিটলিস · দিন ৩: ইন্টারলাকেন · দিন ৪-৫: জেনেভা ও বার্ন · দিন ৬-৭: গালা ডিনার ও প্রস্থান।',
    terms: 'Schengen visa required. Subject to R-15 Mercury qualification (1,20,00,000 G1 / 1,80,00,000 G2 BV).',
  },
  {
    sort_order: 11,
    destination: 'Australia Sydney & Gold Coast',
    destination_bn: 'অস্ট্রেলিয়া সিডনি ও গোল্ড কোস্ট',
    image_url: '',
    rank_eligibility: 'R-16 Crown',
    required_bv: 50000000,
    duration: '7 Nights / 8 Days',
    itinerary: 'Day 1: Sydney Arrival · Day 2: Opera House & Harbour Bridge · Day 3: Blue Mountains · Day 4-6: Gold Coast Coastal Retreat · Day 7: Crown Council Dinner · Day 8: Departure.',
    itinerary_bn: 'দিন ১-৩: সিডনি ও ব্লু মাউন্টেনস · দিন ৪-৬: গোল্ড কোস্ট · দিন ৭-৮: ক্রাউন কাউন্সিল ডিনার ও প্রস্থান।',
    terms: 'Subject to R-16 Crown qualification and Australian visa approval.',
  },
  {
    sort_order: 12,
    destination: 'London & UK Royal Tour',
    destination_bn: 'লন্ডন ও ইউকে রয়্যাল ট্যুর',
    image_url: '',
    rank_eligibility: 'R-17 Crown Ambassador',
    required_bv: 75000000,
    duration: '7 Nights / 8 Days',
    itinerary: 'Day 1: London Arrival · Day 2: Buckingham Palace & Westminster · Day 3: Thames River Cruise & Tower Bridge · Day 4: Windsor & Oxford · Day 5-6: Edinburgh Highland Excursion · Day 7-8: Ambassador Gala & Return.',
    itinerary_bn: 'দিন ১-৩: লন্ডন ও টেমস ক্রুজ · দিন ৪: অক্সফোর্ড · দিন ৫-৬: এডিনবরা · দিন ৭-৮: অ্যাম্বাসেডর গালা ও প্রস্থান।',
    terms: 'UK visa required. Subject to R-17 Crown Ambassador verification.',
  },
  {
    sort_order: 13,
    destination: 'USA Super Tour',
    destination_bn: 'ইউএসএ সুপার ট্যুর',
    image_url: '',
    rank_eligibility: 'R-18 Universal Crown Ambassador',
    required_bv: 100000000,
    duration: '10 Nights / 11 Days',
    itinerary: 'Day 1-3: New York City & Statue of Liberty · Day 4-5: Washington D.C. & Niagara Falls · Day 6-8: Las Vegas & Grand Canyon · Day 9-10: Los Angeles & Universal Conclave · Day 11: Return.',
    itinerary_bn: 'দিন ১-৩: নিউ ইয়র্ক · দিন ৪-৫: ওয়াশিংটন ও নায়াগ্রা · দিন ৬-৮: লাস ভেগাস · দিন ৯-১১: লস অ্যাঞ্জেলেস ও প্রত্যাবর্তন।',
    terms: 'US visa required. Subject to R-18 Universal Crown Ambassador qualification and verified corporate charter.',
  },
];

const INITIAL_PRODUCTS = [
  {
    sku: 'WVDH-EXEC-001',
    name: 'Executive Business Starter Kit',
    name_bn: 'এক্সিকিউটিভ বিজনেস স্টার্টার কিট',
    category: 'Executive Business Package',
    description: 'Corporate presentation folder, printed WVDH Business Prospectus (WDH/PROSP/2026-v3), executive metal pen, and associate onboarding handbook.',
    description_bn: 'কর্পোরেট প্রেজেন্টেশন ফোল্ডার, প্রিন্টেড বিজনেস প্রসপেক্টাস, এক্সিকিউটিভ কলম এবং অনবোর্ডিং হ্যান্ডবুক।',
    image_url: '/src/assets/images/product_executive_package_1795950545311.jpg',
    mrp: 1999,
    distributor_price: 1499,
    bv: 200,
    stock: 250,
  },
  {
    sku: 'WVDH-NUTR-002',
    name: 'Nura Daily Botanical Wellness Complex',
    name_bn: 'নুরা ডেইলি বোটানিক্যাল ওয়েলনেস কমপ্লেক্স',
    category: 'Daily Nutrition & Wellness',
    description: '60-capsule daily herbal botanical blend formulated for everyday balanced nutrition routines. Non-GMO, vegetarian capsule shell.',
    description_bn: 'দৈনন্দিন পুষ্টির ভারসাম্য বজায় রাখতে সহায়ক ৬০টি ভেষজ ক্যাপসুলের প্যাক।',
    image_url: '/src/assets/images/product_nutrition_wellness_1795950545115.jpg',
    mrp: 1450,
    distributor_price: 1120,
    bv: 120,
    stock: 400,
  },
  {
    sku: 'WVDH-CARE-003',
    name: 'Aura Botanical Hygiene Quartet',
    name_bn: 'অরা বোটানিক্যাল হাইজিন সেট',
    category: 'Personal Care & Hygiene',
    description: 'Four-piece daily hygiene set featuring Bergamot & Neroli Gentle Cleanser, Rose & Calendula Wash, Geranium Body Wash, and Sandalwood Refreshing Mist.',
    description_bn: 'দৈনন্দিন ব্যক্তিগত পরিচর্যার জন্য চারটি প্রাকৃতিক ক্লিনজার ও বডি ওয়াশ সেট।',
    image_url: '/src/assets/images/product_personal_care_1795950545806.jpg',
    mrp: 1850,
    distributor_price: 1390,
    bv: 150,
    stock: 320,
  },
  {
    sku: 'WVDH-LIFE-004',
    name: 'Essential Corporate Travel & Tech Organizer',
    name_bn: 'কর্পোরেট ট্রাভেল ও টেক অর্গানাইজার',
    category: 'Essential Lifestyle Products',
    description: 'Water-resistant structured canvas travel pouch with dedicated compartments for smartphone, power bank, documents, and ID credentials.',
    description_bn: 'স্মার্টফোন, পাওয়ার ব্যাংক ও ডকুমেন্ট রাখার জন্য টেকসই কর্পোরেট ট্রাভেল পাউচ।',
    image_url: '/src/assets/images/product_executive_package_1795950545311.jpg',
    mrp: 1299,
    distributor_price: 949,
    bv: 100,
    stock: 180,
  },
  {
    sku: 'WVDH-ADMOB-005',
    name: 'Daily Video AdMob Corporate Training & Media Suite',
    name_bn: 'ডেইলি ভিডিও অ্যাডমব কর্পোরেট মিডিয়া স্যুইট',
    category: 'Daily Video AdMob Package',
    description: 'Digital entrepreneur media curriculum and verified brand campaign access pass. Subject to applicable advertising compliance policies.',
    description_bn: 'ডিজিটাল উদ্যোক্তাদের জন্য মিডিয়া প্রশিক্ষণ এবং অনুমোদিত ভিডিও ক্যাম্পেইন অ্যাক্সেস প্যাক।',
    image_url: '/src/assets/images/hero_corporate_enterprise_1795950545213.jpg',
    mrp: 2499,
    distributor_price: 1999,
    bv: 250,
    stock: 500,
  },
];

const INITIAL_VIDEO_TASKS = [
  {
    title: 'WVDH Corporate Compliance & Direct Selling Rules 2021 Overview',
    title_bn: 'WVDH কর্পোরেট কমপ্লায়েন্স ও ডিরেক্ট সেলিং রুলস ২০২১ পরিচিতি',
    advertiser: 'WVDH Corporate Learning',
    category: 'Corporate Orientation',
    video_url: '',
    duration_seconds: 45,
    views_required_per_bv: 30000,
    reward_bv_per_view: 0.00003333,
    is_google_ad: 0,
    policy_approved: 1,
  },
  {
    title: 'Fuel-Less Digital Entrepreneurship: Understanding 40:60 Dual-Leg Volume',
    title_bn: 'ফুয়েল-লেস ডিজিটাল উদ্যোক্তা: ৪০:৬০ ডুয়াল-লেগ ভলিউম ধারণা',
    advertiser: 'WVDH Training Division',
    category: 'Business Education',
    video_url: '',
    duration_seconds: 60,
    views_required_per_bv: 30000,
    reward_bv_per_view: 0.00003333,
    is_google_ad: 0,
    policy_approved: 1,
  },
  {
    title: 'Consumer Product Showcase: Nura Wellness & Aura Botanical Hygiene',
    title_bn: 'কনজিউমার প্রোডাক্ট শোকেস: নুরা ওয়েলনেস ও অরা হাইজিন',
    advertiser: 'WVDH Consumer Brands',
    category: 'Brand Awareness',
    video_url: '',
    duration_seconds: 30,
    views_required_per_bv: 30000,
    reward_bv_per_view: 0.00003333,
    is_google_ad: 0,
    policy_approved: 1,
  },
  {
    title: 'Third-Party AdMob Rewarded Slot (Policy Review Hold)',
    title_bn: 'তৃতীয় পক্ষের অ্যাডমব রিওয়ার্ড স্লট (নীতি পর্যালোচনাধীন)',
    advertiser: 'External Ad Network',
    category: 'External Ad Policy Hold',
    video_url: '',
    duration_seconds: 30,
    views_required_per_bv: 30000,
    reward_bv_per_view: 0,
    is_google_ad: 1,
    policy_approved: 0,
  },
];

const DEFAULT_SETTINGS: Array<[string, string]> = [
  ['company_name', 'WATCH VIDEO, DREAM IN HAND PVT. LTD.'],
  ['brand_name', 'WVDH'],
  ['tagline', "Empowering India's Digital Entrepreneurs"],
  ['description_bn', 'ভারতের প্রথম ডুয়েল-লেগ ডিজিটাল ভিডিও অ্যাড ও কনজিউমার ডিরেক্ট সেলিং প্রতিষ্ঠান।'],
  ['prospectus_code', 'WDH/PROSP/2026-v3'],
  ['mca_cin', 'U74999DL2021PTC389210'],
  ['mca_cin_verified', 'pending_verification'],
  ['iso_certification', 'ISO 9001:2020 Certified'],
  ['iso_verified', 'pending_verification'],
  ['ds_rules_compliance', 'Direct Selling Rules 2021 Compliance'],
  ['ds_rules_verified', 'pending_verification'],
  ['joining_fee', '0'],
  ['min_individual_bv', '200'],
  ['rank_ratio_weaker', '40'],
  ['rank_ratio_stronger', '60'],
  ['binary_matching_rate_percent', '10'],
  ['binary_matching_rule_note', 'Binary matching commission rate is configured separately by Administrator and is independent of the 40:60 rank qualification ratio.'],
  ['carry_forward_enabled', 'true'],
  ['require_senior_secret_code', 'false'],
  ['video_views_per_bv', '30000'],
  ['video_bv_value_inr', '100'],
  ['google_ad_rewards_enabled', 'false'],
  ['hero_banner_headline', "Empowering India's Digital Entrepreneurs"],
  ['hero_banner_subtext', 'A structured consumer direct-selling and verified digital video engagement ecosystem built on transparent rank rules and dual-leg accountability.'],
  ['corporate_hq', 'Barakhamba Road, Connaught Place, New Delhi - 110001'],
  ['helpline', '+91 7098607404'],
  ['toll_free', '1800-889-9322'],
  ['support_email', 'support@dreaminhand.in'],
  ['whatsapp_number', '917098607404'],
  ['legal_documents_status', 'pending_verification'],
  ['payment_bank_verified', 'false'],
];

export function seedReferenceData(): void {
  const rankCount = (db.prepare('SELECT COUNT(*) as c FROM rank_configuration').get() as { c: number }).c;
  if (rankCount === 0) {
    const insertRank = db.prepare(
      `INSERT INTO rank_configuration (
        rank_code, rank_order, title, title_bn, total_bv, weaker_g1_bv, stronger_g2_bv,
        weaker_g1_label, stronger_g2_label, rsa_compensation_text, rsa_amount_numeric,
        is_monthly, tour_promotions, tour_promotions_bn
      ) VALUES (
        @rank_code, @rank_order, @title, @title_bn, @total_bv, @weaker_g1_bv, @stronger_g2_bv,
        @weaker_g1_label, @stronger_g2_label, @rsa_compensation_text, @rsa_amount_numeric,
        @is_monthly, @tour_promotions, @tour_promotions_bn
      )`
    );
    const tx = db.transaction(() => {
      for (const r of OFFICIAL_18_RANKS) insertRank.run(r);
    });
    tx();
  }

  const flagCount = (db.prepare('SELECT COUNT(*) as c FROM rank_verification_flags').get() as { c: number }).c;
  if (flagCount === 0) {
    const insertFlag = db.prepare(
      'INSERT INTO rank_verification_flags (flag_key, title, description, is_verified) VALUES (?, ?, ?, 0)'
    );
    for (const f of VERIFICATION_FLAGS) {
      insertFlag.run(f.flag_key, f.title, f.description);
    }
  }

  const tourCount = (db.prepare('SELECT COUNT(*) as c FROM tour_information').get() as { c: number }).c;
  if (tourCount === 0) {
    const insertTour = db.prepare(
      `INSERT INTO tour_information (
        sort_order, destination, destination_bn, image_url, rank_eligibility,
        required_bv, duration, itinerary, itinerary_bn, terms
      ) VALUES (
        @sort_order, @destination, @destination_bn, @image_url, @rank_eligibility,
        @required_bv, @duration, @itinerary, @itinerary_bn, @terms
      )`
    );
    const tx = db.transaction(() => {
      for (const t of OFFICIAL_13_TOURS) insertTour.run(t);
    });
    tx();
  }

  const productCount = (db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c;
  if (productCount === 0) {
    const insertProd = db.prepare(
      `INSERT INTO products (
        sku, name, name_bn, category, description, description_bn,
        image_url, mrp, distributor_price, bv, stock
      ) VALUES (
        @sku, @name, @name_bn, @category, @description, @description_bn,
        @image_url, @mrp, @distributor_price, @bv, @stock
      )`
    );
    const tx = db.transaction(() => {
      for (const p of INITIAL_PRODUCTS) insertProd.run(p);
    });
    tx();
  }

  const videoCount = (db.prepare('SELECT COUNT(*) as c FROM video_tasks').get() as { c: number }).c;
  if (videoCount === 0) {
    const insertVideo = db.prepare(
      `INSERT INTO video_tasks (
        title, title_bn, advertiser, category, video_url, duration_seconds,
        views_required_per_bv, reward_bv_per_view, is_google_ad, policy_approved
      ) VALUES (
        @title, @title_bn, @advertiser, @category, @video_url, @duration_seconds,
        @views_required_per_bv, @reward_bv_per_view, @is_google_ad, @policy_approved
      )`
    );
    const tx = db.transaction(() => {
      for (const v of INITIAL_VIDEO_TASKS) insertVideo.run(v);
    });
    tx();
  }

  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO website_settings (setting_key, setting_value) VALUES (?, ?)'
  );
  for (const [k, v] of DEFAULT_SETTINGS) {
    insertSetting.run(k, v);
  }

  db.prepare(
    `UPDATE website_settings
     SET setting_value = ?, updated_at = datetime('now')
     WHERE setting_key = 'description_bn'
       AND setting_value = ?`
  ).run(
    'ভারতের প্রথম ডুয়েল-লেগ ডিজিটাল ভিডিও অ্যাড ও কনজিউমার ডিরেক্ট সেলিং প্রতিষ্ঠান।',
    'ভারতের প্রথম ফুয়েল-লেস ডিজিটাল ভিডিও অ্যাড ও কনজিউমার ডিরেক্ট সেলিং প্রতিষ্ঠান।'
  );
}
