import React, { useState } from 'react';
import { CheckCircle2, Printer, Search, ShieldCheck, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { apiRequest } from '../lib/api.ts';
import type { AuthUser } from '../types/index.ts';

interface WelcomeLetter {
  memberCode: string;
  fullName: string;
  sponsorCode: string;
  placementSide: string;
  joiningFee: string;
  registeredAt: string;
}

export const JoinFreePage: React.FC = () => {
  const { setSession, navigate, showToast, settings } = useApp();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Step 1
  const [sponsorId, setSponsorId] = useState('');
  const [sponsorName, setSponsorName] = useState('');
  const [seniorSecretCode, setSeniorSecretCode] = useState('');
  const [placementSide, setPlacementSide] = useState<'left' | 'right'>('left');

  // Step 2
  const [passportPhoto, setPassportPhoto] = useState<File | null>(null);
  const [fullName, setFullName] = useState('');
  const [fatherHusbandName, setFatherHusbandName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');

  // Step 3 (Optional where applicable)
  const [panNumber, setPanNumber] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [nomineeName, setNomineeName] = useState('');
  const [nomineeRelationship, setNomineeRelationship] = useState('');

  // Step 4
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Step 5
  const [submitting, setSubmitting] = useState(false);
  const [welcome, setWelcome] = useState<WelcomeLetter | null>(null);

  const requireSecret = settings.require_senior_secret_code === 'true';

  const lookupSponsor = async () => {
    if (!sponsorId.trim()) return;
    try {
      const res = await apiRequest<{ sponsorCode: string; sponsorName: string }>(
        `/api/members/lookup-sponsor/${encodeURIComponent(sponsorId.trim())}`
      );
      setSponsorId(res.sponsorCode);
      setSponsorName(res.sponsorName);
      showToast(`Sponsor verified: ${res.sponsorName}`, 'success');
    } catch (err) {
      setSponsorName('');
      showToast(err instanceof Error ? err.message : 'Sponsor not found.', 'error');
    }
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8 || password !== confirmPassword) {
      showToast('Passwords must match and be at least 8 characters.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('sponsorId', sponsorId);
      fd.append('seniorSecretCode', seniorSecretCode);
      fd.append('placementSide', placementSide);
      fd.append('fullName', fullName);
      fd.append('fatherHusbandName', fatherHusbandName);
      fd.append('mobile', mobile);
      fd.append('email', email);
      fd.append('address', address);
      fd.append('city', city);
      fd.append('pinCode', pinCode);
      fd.append('panNumber', panNumber);
      fd.append('aadhaarNumber', aadhaarNumber);
      fd.append('bankName', bankName);
      fd.append('accountNumber', accountNumber);
      fd.append('ifscCode', ifscCode);
      fd.append('nomineeName', nomineeName);
      fd.append('nomineeRelationship', nomineeRelationship);
      fd.append('password', password);
      fd.append('confirmPassword', confirmPassword);
      if (passportPhoto) {
        fd.append('passportPhoto', passportPhoto);
      }

      const res = await apiRequest<{
        token: string;
        user: AuthUser;
        welcomeLetter: WelcomeLetter;
      }>('/api/members/register', {
        method: 'POST',
        body: fd,
      });

      setSession(res.token, res.user);
      setWelcome(res.welcomeLetter);
      setStep(5);
      showToast(`Registration confirmed! Member ID: ${res.welcomeLetter.memberCode}`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Registration failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const stepLabels = [
    '1. Sponsor & Leg',
    '2. Personal Details',
    '3. KYC & Bank',
    '4. Security',
    '5. Welcome Letter',
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2 border-b border-slate-200 pb-5">
        <p className="text-xs font-semibold text-[#B91C1C]">
          100% ZERO JOINING FEE · Subject to Approved Company Policy
        </p>
        <h1 className="font-display text-3xl font-bold text-slate-900">
          5-Step Secure Distributor Registration
        </h1>
        <p className="text-xs text-slate-600">
          ভারতের প্রথম ডুয়েল-লেগ ডিজিটাল ভিডিও অ্যাড ও কনজিউমার ডিরেক্ট সেলিং প্রতিষ্ঠান।
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-5 gap-2 text-xs">
        {stepLabels.map((label, idx) => {
          const num = (idx + 1) as 1 | 2 | 3 | 4 | 5;
          const active = step === num;
          const done = step > num;
          return (
            <div
              key={label}
              className={`p-2.5 rounded border text-center font-medium truncate ${
                active
                  ? 'bg-[#0B162C] text-white border-[#0B162C]'
                  : done
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-white text-slate-500 border-slate-200'
              }`}
            >
              {label}
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Step 1: Sponsor &amp; Binary Placement
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sponsor Member ID (Leave blank for Corporate Root if first member)
                </label>
                <input
                  type="text"
                  placeholder="e.g. WVDH100001"
                  value={sponsorId}
                  onChange={(e) => setSponsorId(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num border border-slate-300 rounded"
                />
              </div>
              <button
                type="button"
                onClick={lookupSponsor}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#0B162C] text-white text-xs font-semibold rounded min-h-[38px]"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Verify Sponsor</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Sponsor Name</label>
              <input
                type="text"
                readOnly
                value={sponsorName || 'Verified automatically on lookup'}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded text-slate-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Senior Secret Code {requireSecret ? '(Required by Policy)' : '(Optional)'}
              </label>
              <input
                type="text"
                placeholder="Issued by Administrator (never displayed publicly)"
                value={seniorSecretCode}
                onChange={(e) => setSeniorSecretCode(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-num border border-slate-300 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">
                Binary Placement Leg
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPlacementSide('left')}
                  className={`p-3 rounded border text-xs font-semibold ${
                    placementSide === 'left'
                      ? 'bg-[#0B162C] text-white border-[#0B162C]'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  Left Leg (Group 1 · 40% Target)
                </button>
                <button
                  type="button"
                  onClick={() => setPlacementSide('right')}
                  className={`p-3 rounded border text-xs font-semibold ${
                    placementSide === 'right'
                      ? 'bg-[#0B162C] text-white border-[#0B162C]'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  Right Leg (Group 2 · 60% Target)
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-2.5 bg-[#B91C1C] text-white text-xs font-semibold rounded"
              >
                Continue to Step 2 →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Step 2: Personal &amp; Contact Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Father&apos;s / Husband&apos;s Name
                </label>
                <input
                  type="text"
                  value={fatherHusbandName}
                  onChange={(e) => setFatherHusbandName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Mobile Number (10 digits) *
                </label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Residential Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  City / District
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">PIN Code</label>
                <input
                  type="text"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Passport Photograph (Optional, JPG/PNG/WEBP max 3MB)
              </label>
              <label className="flex items-center gap-2 px-3 py-2 border border-dashed border-slate-300 rounded cursor-pointer text-xs text-slate-600 hover:bg-slate-50">
                <Upload className="w-4 h-4" />
                <span>{passportPhoto ? passportPhoto.name : 'Choose Passport Photograph'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setPassportPhoto(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 text-xs font-medium border border-slate-300 rounded"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!fullName.trim() || !mobile.trim() || !email.trim()) {
                    showToast('Full Name, Mobile, and Email are required.', 'error');
                    return;
                  }
                  setStep(3);
                }}
                className="px-6 py-2.5 bg-[#B91C1C] text-white text-xs font-semibold rounded"
              >
                Continue to Step 3 →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Step 3: PAN, Aadhaar, Bank &amp; Nominee (Optional at Registration)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                All optional KYC/bank fields can also be completed later inside the secure KYC Center. Sensitive data is encrypted at rest on the server.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="PAN Number (Optional)"
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded"
              />
              <input
                type="text"
                placeholder="Aadhaar Number (Optional)"
                value={aadhaarNumber}
                onChange={(e) => setAadhaarNumber(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded"
              />
              <input
                type="text"
                placeholder="Bank Name (Optional)"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded"
              />
              <input
                type="text"
                placeholder="Bank Account Number (Optional)"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded"
              />
              <input
                type="text"
                placeholder="IFSC Code (Optional)"
                value={ifscCode}
                onChange={(e) => setIfscCode(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded"
              />
              <input
                type="text"
                placeholder="Nominee Full Name (Optional)"
                value={nomineeName}
                onChange={(e) => setNomineeName(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded"
              />
            </div>
            <input
              type="text"
              placeholder="Nominee Relationship (Optional, e.g. Spouse / Parent)"
              value={nomineeRelationship}
              onChange={(e) => setNomineeRelationship(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
            />

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 text-xs font-medium border border-slate-300 rounded"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="px-6 py-2.5 bg-[#B91C1C] text-white text-xs font-semibold rounded"
              >
                Continue to Step 4 →
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <form onSubmit={handleFinalSubmit} className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0B162C]" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Step 4: Portal Password &amp; Final Confirmation
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Portal Password (min 8 chars) *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
            </div>

            <div className="p-3 rounded bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
              <p>
                <span className="font-semibold text-slate-900">Applicant:</span> {fullName} ({email})
              </p>
              <p>
                <span className="font-semibold text-slate-900">Placement:</span>{' '}
                {placementSide === 'left' ? 'Left Leg (Group 1)' : 'Right Leg (Group 2)'} · Sponsor:{' '}
                {sponsorId || 'CORPORATE'}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Joining Fee:</span> ₹0 (Zero Joining Fee)
              </p>
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-4 py-2 text-xs font-medium border border-slate-300 rounded"
              >
                ← Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold rounded disabled:opacity-50"
              >
                {submitting ? 'Generating Member ID...' : 'Complete Free Registration'}
              </button>
            </div>
          </form>
        )}

        {step === 5 && welcome && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-6 h-6" />
                <div>
                  <p className="text-xs font-semibold">OFFICIAL WELCOME LETTER</p>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Registration Confirmed
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B162C] text-white text-xs font-semibold rounded"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Letter</span>
              </button>
            </div>

            <div className="p-5 rounded-lg bg-[#0B162C] text-white space-y-3 text-sm">
              <p className="text-xs text-amber-300">WATCH VIDEO, DREAM IN HAND PVT. LTD. (WVDH)</p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block">Member ID</span>
                  <span className="font-mono-num text-lg font-bold text-amber-300">
                    {welcome.memberCode}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Joining Fee</span>
                  <span className="font-semibold text-emerald-300">{welcome.joiningFee}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Distributor Name</span>
                  <span className="font-semibold">{welcome.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Sponsor &amp; Leg</span>
                  <span className="font-mono-num">
                    {welcome.sponsorCode} ({welcome.placementSide})
                  </span>
                </div>
              </div>
            </div>

            <div className="no-print flex justify-end">
              <button
                type="button"
                onClick={() => navigate('erp')}
                className="px-6 py-2.5 bg-[#B91C1C] text-white text-xs font-semibold rounded"
              >
                Enter Member ERP Dashboard →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
