import React, { useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone, Search, Send } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { apiRequest } from '../lib/api.ts';

interface TrackedTicket {
  ticket_number: string;
  category: string;
  subject: string;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at: string;
  updated_at: string;
}

export const ContactSupportPage: React.FC = () => {
  const { settings, showToast, user } = useApp();
  const [name, setName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [category, setCategory] = useState('Distributor Helpdesk');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdTicketNo, setCreatedTicketNo] = useState<string | null>(null);

  const [trackTicketNo, setTrackTicketNo] = useState('');
  const [trackEmail, setTrackEmail] = useState('');
  const [tracked, setTracked] = useState<TrackedTicket | null>(null);

  const helpline = settings.helpline || '+91 7098607404';
  const tollFree = settings.toll_free || '1800-889-9322';
  const supportEmail = settings.support_email || 'support@dreaminhand.in';
  const hq = settings.corporate_hq || 'Barakhamba Road, Connaught Place, New Delhi - 110001';
  const whatsapp = settings.whatsapp_number || '917098607404';

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest<{ ticketNumber: string; message: string }>('/api/support/tickets', {
        method: 'POST',
        body: JSON.stringify({ name, email, mobile, category, subject, message }),
      });
      setCreatedTicketNo(res.ticketNumber);
      setTrackTicketNo(res.ticketNumber);
      setTrackEmail(email);
      setSubject('');
      setMessage('');
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to submit ticket.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ ticket: TrackedTicket }>(
        `/api/support/tickets/track?ticketNumber=${encodeURIComponent(trackTicketNo)}&email=${encodeURIComponent(trackEmail)}`
      );
      setTracked(res.ticket);
    } catch (err) {
      setTracked(null);
      showToast(err instanceof Error ? err.message : 'Ticket not found.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold text-[#B91C1C]">Customer &amp; Distributor Support</p>
        <h1 className="font-display text-3xl font-bold text-slate-900">
          Contact, Grievance Redressal &amp; Helpdesk
        </h1>
        <p className="text-sm text-slate-600">
          WATCH VIDEO, DREAM IN HAND PVT. LTD. — Direct support channels and tracked complaint resolution.
        </p>
      </div>

      {/* Contact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
          <MapPin className="w-5 h-5 text-[#B91C1C]" />
          <p className="font-semibold text-slate-900">Corporate HQ</p>
          <p className="text-slate-600">{hq}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
          <Phone className="w-5 h-5 text-[#0B162C]" />
          <p className="font-semibold text-slate-900">Helpline &amp; Toll-Free</p>
          <p className="font-mono-num text-slate-700">{helpline}</p>
          <p className="font-mono-num text-slate-700">{tollFree}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
          <Mail className="w-5 h-5 text-[#0B162C]" />
          <p className="font-semibold text-slate-900">Official Email</p>
          <p className="text-slate-700">{supportEmail}</p>
        </div>
        <div className="bg-[#0B162C] text-white rounded-lg p-5 space-y-3">
          <MessageCircle className="w-5 h-5 text-emerald-400" />
          <p className="font-semibold">WhatsApp Helpdesk</p>
          <a
            href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
            target="_blank"
            rel="noreferrer"
            className="inline-block px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
          >
            Open WhatsApp Chat
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Complaint / Ticket Form */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Register Support Request or Complaint
          </h2>

          {createdTicketNo && (
            <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
              Ticket registered successfully. Your Ticket Number:{' '}
              <span className="font-mono-num font-bold">{createdTicketNo}</span>
            </div>
          )}

          <form onSubmit={handleCreateTicket} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded"
              />
              <input
                type="tel"
                required
                placeholder="Mobile Number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="email"
                required
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded bg-white"
              >
                <option value="Customer Support">Customer Support</option>
                <option value="Distributor Helpdesk">Distributor Helpdesk</option>
                <option value="KYC & Bank Verification">KYC &amp; Bank Verification</option>
                <option value="Order & Delivery">Order &amp; Delivery</option>
                <option value="Grievance / Complaint">Grievance / Complaint</option>
              </select>
            </div>
            <input
              type="text"
              required
              placeholder="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
            />
            <textarea
              rows={4}
              required
              placeholder="Describe your inquiry or grievance in detail..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold rounded disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Submitting...' : 'Submit Ticket'}</span>
            </button>
          </form>
        </div>

        {/* Ticket Tracker */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">Track Existing Ticket</h2>
          <form onSubmit={handleTrackTicket} className="space-y-3">
            <input
              type="text"
              required
              placeholder="Ticket Number (e.g. WVDH-TKT-...)"
              value={trackTicketNo}
              onChange={(e) => setTrackTicketNo(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono-num border border-slate-300 rounded"
            />
            <input
              type="email"
              required
              placeholder="Registered Email Address"
              value={trackEmail}
              onChange={(e) => setTrackEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B162C] text-white text-xs font-semibold rounded"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Check Ticket Status</span>
            </button>
          </form>

          {tracked && (
            <div className="p-4 rounded bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono-num font-bold text-slate-900">
                  {tracked.ticket_number}
                </span>
                <span className="font-semibold uppercase text-[#B91C1C]">{tracked.status}</span>
              </div>
              <p className="font-semibold text-slate-800">{tracked.subject}</p>
              <p className="text-slate-600">{tracked.message}</p>
              {tracked.admin_reply && (
                <div className="pt-2 border-t border-slate-200">
                  <p className="font-semibold text-emerald-800">Corporate Helpdesk Reply:</p>
                  <p className="text-slate-700 mt-0.5">{tracked.admin_reply}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
