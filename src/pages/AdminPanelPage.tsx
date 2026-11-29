import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  FileCheck,
  KeyRound,
  Package,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { apiRequest, getAuthToken } from '../lib/api.ts';

type AdminTab =
  | 'overview'
  | 'members'
  | 'products'
  | 'orders'
  | 'ranks'
  | 'tours'
  | 'videos'
  | 'wallet'
  | 'kyc'
  | 'tickets'
  | 'settings'
  | 'audit';

export const AdminPanelPage: React.FC = () => {
  const { user, navigate, showToast, ranks, verificationFlags, tours, products, settings, refreshPublicData } =
    useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [metrics, setMetrics] = useState<Record<string, number>>({});
  const [members, setMembers] = useState<Array<Record<string, string | number>>>([]);
  const [secretCodes, setSecretCodes] = useState<Array<Record<string, string | number>>>([]);
  const [issuedPlainCode, setIssuedPlainCode] = useState<string | null>(null);
  const [orders, setOrders] = useState<Array<Record<string, string | number>>>([]);
  const [withdrawals, setWithdrawals] = useState<Array<Record<string, string | number>>>([]);
  const [kycList, setKycList] = useState<Array<Record<string, string | number>>>([]);
  const [tickets, setTickets] = useState<Array<Record<string, string | number>>>([]);
  const [videos, setVideos] = useState<Array<Record<string, string | number>>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<Record<string, string | number>>>([]);
  const [rankAudits, setRankAudits] = useState<Array<Record<string, string | number>>>([]);
  const [backups, setBackups] = useState<Array<{ filename: string; sizeBytes: number; createdAt: string }>>([]);

  // Forms
  const [bvMemberId, setBvMemberId] = useState('');
  const [bvAmount, setBvAmount] = useState('');
  const [bvNotes, setBvNotes] = useState('');
  const [secretAssignee, setSecretAssignee] = useState('');

  // New Product form
  const [newSku, setNewSku] = useState('');
  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState('Daily Nutrition & Wellness');
  const [newMrp, setNewMrp] = useState('');
  const [newDp, setNewDp] = useState('');
  const [newBv, setNewBv] = useState('');
  const [newStock, setNewStock] = useState('100');

  // Wallet credit form
  const [creditMemberCode, setCreditMemberCode] = useState('');
  const [creditCategory, setCreditCategory] = useState('approved_incentives');
  const [creditAmount, setCreditAmount] = useState('');
  const [creditDesc, setCreditDesc] = useState('');

  // Ticket reply
  const [ticketReplies, setTicketReplies] = useState<Record<number, string>>({});

  // Settings form
  const [settingsDraft, setSettingsDraft] = useState<Record<string, string>>({});

  // Rank edit
  const [editingRank, setEditingRank] = useState<string | null>(null);
  const [rankDraft, setRankDraft] = useState<{
    total_bv: string;
    weaker_g1_bv: string;
    stronger_g2_bv: string;
    rsa_compensation_text: string;
    tour_promotions: string;
  }>({
    total_bv: '',
    weaker_g1_bv: '',
    stronger_g2_bv: '',
    rsa_compensation_text: '',
    tour_promotions: '',
  });

  // Super Admin account creation
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminMobile, setAdminMobile] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminRole, setAdminRole] = useState('admin');

  const isAuthorized = user && ['super_admin', 'admin', 'regional_manager'].includes(user.role);

  const loadTabData = async () => {
    if (!isAuthorized) return;
    try {
      const ov = await apiRequest<{ metrics: Record<string, number> }>('/api/admin/overview');
      setMetrics(ov.metrics || {});
      setSettingsDraft(settings);

      const [mRes, cRes, oRes, wRes, kRes, tRes, vRes, aRes, rAuditRes] = await Promise.all([
        apiRequest<{ members: Array<Record<string, string | number>> }>('/api/admin/members'),
        apiRequest<{ codes: Array<Record<string, string | number>> }>('/api/admin/secret-codes'),
        apiRequest<{ orders: Array<Record<string, string | number>> }>('/api/admin/orders'),
        apiRequest<{ withdrawals: Array<Record<string, string | number>> }>('/api/admin/withdrawals'),
        apiRequest<{ records: Array<Record<string, string | number>> }>('/api/admin/kyc'),
        apiRequest<{ tickets: Array<Record<string, string | number>> }>('/api/admin/tickets'),
        apiRequest<{ tasks: Array<Record<string, string | number>> }>('/api/admin/videos'),
        apiRequest<{ logs: Array<Record<string, string | number>> }>('/api/admin/audit-logs'),
        apiRequest<{ audits: Array<Record<string, string | number>> }>('/api/admin/ranks/audit'),
      ]);
      setMembers(mRes.members || []);
      setSecretCodes(cRes.codes || []);
      setOrders(oRes.orders || []);
      setWithdrawals(wRes.withdrawals || []);
      setKycList(kRes.records || []);
      setTickets(tRes.tickets || []);
      setVideos(vRes.tasks || []);
      setAuditLogs(aRes.logs || []);
      setRankAudits(rAuditRes.audits || []);

      if (user?.role === 'super_admin') {
        const bRes = await apiRequest<{
          backups: Array<{ filename: string; sizeBytes: number; createdAt: string }>;
        }>('/api/admin/backups');
        setBackups(bRes.backups || []);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Admin load error.', 'error');
    }
  };

  useEffect(() => {
    void loadTabData();
  }, [user]);

  if (!isAuthorized) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <ShieldCheck className="w-10 h-10 text-[#B91C1C] mx-auto" />
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Administrator Control Panel
        </h1>
        <p className="text-sm text-slate-600">
          Authorized Super Admin, Admin, or Regional Manager credentials are required.
        </p>
        <button
          type="button"
          onClick={() => navigate('login')}
          className="px-5 py-2.5 bg-[#0B162C] text-white text-xs font-semibold rounded"
        >
          Go to Portal Login
        </button>
      </div>
    );
  }

  const openProtectedKycFile = async (filename: string) => {
    try {
      const token = getAuthToken();
      const resp = await fetch(`/api/kyc/file/${encodeURIComponent(filename)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!resp.ok) throw new Error('Unable to retrieve document');
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'File access denied.', 'error');
    }
  };

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'members', label: 'Members & Codes' },
    { id: 'products', label: 'Products' },
    { id: 'orders', label: 'Orders' },
    { id: 'ranks', label: '18-Rank & Verification' },
    { id: 'tours', label: '13 Tours' },
    { id: 'videos', label: 'Videos & Ad Policy' },
    { id: 'wallet', label: 'Wallets & Payouts' },
    { id: 'kyc', label: 'KYC & Nominees' },
    { id: 'tickets', label: 'Support Tickets' },
    { id: 'settings', label: 'Settings & Legal' },
    { id: 'audit', label: 'Audit & Backups' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="bg-[#0B162C] text-white rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono-num text-amber-300 uppercase">
            Role: {user.role.replace('_', ' ')} · {user.email}
          </p>
          <h1 className="font-display text-2xl font-bold">WVDH Admin Control Panel</h1>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tItem) => (
            <button
              key={tItem.id}
              type="button"
              onClick={() => setTab(tItem.id)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                tab === tItem.id
                  ? 'bg-[#B91C1C] text-white'
                  : 'bg-white/10 text-slate-200 hover:bg-white/15'
              }`}
            >
              {tItem.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Registered Members', val: metrics.membersCount ?? 0, icon: Users },
            { label: 'Active Products', val: metrics.productsCount ?? 0, icon: Package },
            { label: 'Total Orders', val: metrics.ordersCount ?? 0, icon: Package },
            { label: 'Pending KYC', val: metrics.pendingKycCount ?? 0, icon: FileCheck },
            { label: 'Pending Withdrawals', val: metrics.pendingWithdrawalsCount ?? 0, icon: KeyRound },
            { label: 'Open Support Tickets', val: metrics.openTicketsCount ?? 0, icon: Settings },
            {
              label: 'Verified Sales (₹)',
              val: `₹${Number(metrics.verifiedSalesTotal ?? 0).toLocaleString('en-IN')}`,
              icon: CheckCircle2,
            },
            {
              label: 'Verified Order BV',
              val: `${Number(metrics.verifiedBvTotal ?? 0).toLocaleString('en-IN')} BV`,
              icon: Database,
            },
          ].map((m) => (
            <div key={m.label} className="bg-white border border-slate-200 rounded-lg p-5">
              <p className="text-xs text-slate-500">{m.label}</p>
              <p className="font-mono-num text-2xl font-bold text-slate-900 mt-1">{m.val}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'members' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await apiRequest(`/api/admin/members/${bvMemberId}/bv-adjust`, {
                    method: 'POST',
                    body: JSON.stringify({ bvAmount: Number(bvAmount), notes: bvNotes }),
                  });
                  showToast('BV adjusted and propagated.', 'success');
                  setBvAmount('');
                  setBvNotes('');
                  await loadTabData();
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'BV adjustment failed.', 'error');
                }
              }}
              className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
            >
              <h2 className="font-display text-base font-bold text-slate-900">
                Credit Verified Member BV
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  placeholder="Member DB ID"
                  value={bvMemberId}
                  onChange={(e) => setBvMemberId(e.target.value)}
                  className="px-3 py-2 text-xs border border-slate-300 rounded"
                />
                <input
                  type="number"
                  required
                  placeholder="BV Amount"
                  value={bvAmount}
                  onChange={(e) => setBvAmount(e.target.value)}
                  className="px-3 py-2 text-xs border border-slate-300 rounded"
                />
              </div>
              <input
                type="text"
                placeholder="Audit reason / reference"
                value={bvNotes}
                onChange={(e) => setBvNotes(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#0B162C] text-white text-xs font-semibold rounded"
              >
                Credit &amp; Propagate BV
              </button>
            </form>

            <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
              <h2 className="font-display text-base font-bold text-slate-900">
                Issue Senior Secret Code
              </h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Assigned Senior Name (Optional)"
                  value={secretAssignee}
                  onChange={(e) => setSecretAssignee(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const res = await apiRequest<{ plainCode: string }>('/api/admin/secret-codes', {
                      method: 'POST',
                      body: JSON.stringify({ assignedToName: secretAssignee }),
                    });
                    setIssuedPlainCode(res.plainCode);
                    setSecretAssignee('');
                    await loadTabData();
                  }}
                  className="px-4 py-2 bg-[#B91C1C] text-white text-xs font-semibold rounded"
                >
                  Generate Code
                </button>
              </div>
              {issuedPlainCode && (
                <p className="p-2.5 rounded bg-emerald-50 border border-emerald-200 font-mono-num text-xs font-bold text-emerald-900">
                  One-Time Plaintext Secret Code: {issuedPlainCode}
                </p>
              )}
              <div className="text-[11px] text-slate-500 max-h-24 overflow-y-auto">
                {secretCodes.map((c) => (
                  <p key={String(c.id)} className="font-mono-num">
                    {c.code_prefix}*** · {c.assigned_to_name || 'Unassigned'} ·{' '}
                    {c.is_used ? 'Used' : 'Available'}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5 overflow-x-auto">
            <h2 className="font-display text-base font-bold text-slate-900 mb-3">
              Registered Distributors ({members.length})
            </h2>
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 px-2 text-left">DB ID</th>
                  <th className="py-2 px-2 text-left">Member Code</th>
                  <th className="py-2 px-2 text-left">Name</th>
                  <th className="py-2 px-2 text-left">Rank</th>
                  <th className="py-2 px-2 text-right">Ind BV</th>
                  <th className="py-2 px-2 text-right">G1 / G2 BV</th>
                  <th className="py-2 px-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((m) => (
                  <tr key={String(m.id)}>
                    <td className="py-2 px-2 font-mono-num">{m.id}</td>
                    <td className="py-2 px-2 font-mono-num font-bold text-[#B91C1C]">
                      {m.member_code}
                    </td>
                    <td className="py-2 px-2">{m.full_name}</td>
                    <td className="py-2 px-2 font-mono-num">{m.current_rank_code}</td>
                    <td className="py-2 px-2 text-right font-mono-num">{m.individual_bv}</td>
                    <td className="py-2 px-2 text-right font-mono-num">
                      {m.group1_bv} / {m.group2_bv}
                    </td>
                    <td className="py-2 px-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const next = m.user_status === 'active' ? 'suspended' : 'active';
                          await apiRequest(`/api/admin/members/${m.user_id}/status`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: next }),
                          });
                          await loadTabData();
                        }}
                        className="underline text-[#0B162C]"
                      >
                        {m.user_status}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiRequest('/api/admin/products', {
                method: 'POST',
                body: JSON.stringify({
                  sku: newSku,
                  name: newProdName,
                  category: newProdCat,
                  mrp: Number(newMrp),
                  distributor_price: Number(newDp),
                  bv: Number(newBv),
                  stock: Number(newStock),
                }),
              });
              showToast('Product created.', 'success');
              setNewSku('');
              setNewProdName('');
              await refreshPublicData();
              await loadTabData();
            }}
            className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
          >
            <h2 className="font-display text-base font-bold text-slate-900">Add Product</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <input
                required
                placeholder="SKU (e.g. WVDH-006)"
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded"
              />
              <input
                required
                placeholder="Product Name"
                value={newProdName}
                onChange={(e) => setNewProdName(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded"
              />
              <select
                value={newProdCat}
                onChange={(e) => setNewProdCat(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded bg-white"
              >
                <option>Executive Business Package</option>
                <option>Daily Nutrition &amp; Wellness</option>
                <option>Personal Care &amp; Hygiene</option>
                <option>Essential Lifestyle Products</option>
                <option>Daily Video AdMob Package</option>
              </select>
              <input
                type="number"
                required
                placeholder="MRP ₹"
                value={newMrp}
                onChange={(e) => setNewMrp(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded"
              />
              <input
                type="number"
                required
                placeholder="Distributor Price ₹"
                value={newDp}
                onChange={(e) => setNewDp(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  placeholder="BV"
                  value={newBv}
                  onChange={(e) => setNewBv(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded"
                />
                <input
                  type="number"
                  required
                  placeholder="Stock"
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-[#B91C1C] text-white text-xs font-semibold rounded"
            >
              Create Product
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-lg p-5 overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 px-2 text-left">SKU</th>
                  <th className="py-2 px-2 text-left">Product</th>
                  <th className="py-2 px-2 text-right">MRP</th>
                  <th className="py-2 px-2 text-right">DP</th>
                  <th className="py-2 px-2 text-right">BV</th>
                  <th className="py-2 px-2 text-right">Stock</th>
                  <th className="py-2 px-2 text-left">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 px-2 font-mono-num">{p.sku}</td>
                    <td className="py-2 px-2 font-medium">{p.name}</td>
                    <td className="py-2 px-2 text-right font-mono-num">₹{p.mrp}</td>
                    <td className="py-2 px-2 text-right font-mono-num">₹{p.distributor_price}</td>
                    <td className="py-2 px-2 text-right font-mono-num">{p.bv}</td>
                    <td className="py-2 px-2 text-right font-mono-num">{p.stock}</td>
                    <td className="py-2 px-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/api/admin/products/${p.id}`, {
                            method: 'PUT',
                            body: JSON.stringify({ stock: p.stock + 50 }),
                          });
                          await refreshPublicData();
                        }}
                        className="text-[#0B162C] underline"
                      >
                        +50 Stock
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 overflow-x-auto">
          <h2 className="font-display text-base font-bold text-slate-900 mb-3">
            Orders &amp; Payment Verification
          </h2>
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2 px-2 text-left">Order #</th>
                <th className="py-2 px-2 text-left">Customer</th>
                <th className="py-2 px-2 text-right">Paid</th>
                <th className="py-2 px-2 text-right">BV</th>
                <th className="py-2 px-2 text-left">Payment</th>
                <th className="py-2 px-2 text-left">Delivery</th>
                <th className="py-2 px-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={String(o.id)}>
                  <td className="py-2 px-2 font-mono-num font-semibold">{o.order_number}</td>
                  <td className="py-2 px-2">{o.customer_name}</td>
                  <td className="py-2 px-2 text-right font-mono-num">₹{o.total_paid}</td>
                  <td className="py-2 px-2 text-right font-mono-num">{o.total_bv}</td>
                  <td className="py-2 px-2">{o.payment_status}</td>
                  <td className="py-2 px-2">{o.delivery_status}</td>
                  <td className="py-2 px-2 space-x-2">
                    {o.payment_status !== 'verified' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/api/admin/orders/${o.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({
                              payment_status: 'verified',
                              delivery_status: 'packed',
                            }),
                          });
                          showToast('Payment verified & BV credited.', 'success');
                          await loadTabData();
                        }}
                        className="px-2 py-1 bg-emerald-700 text-white rounded text-[11px]"
                      >
                        Verify Payment
                      </button>
                    )}
                    {o.delivery_status !== 'delivered' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/api/admin/orders/${o.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({
                              delivery_status: 'delivered',
                              tracking_code: `TRK-${o.id}IN`,
                            }),
                          });
                          await loadTabData();
                        }}
                        className="px-2 py-1 bg-[#0B162C] text-white rounded text-[11px]"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'ranks' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              6 Mandatory Rank Matrix Verification Flags
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {verificationFlags.map((flag) => (
                <div
                  key={flag.flag_key}
                  className="p-3 rounded border border-slate-200 flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{flag.title}</p>
                    <p className="text-slate-600 mt-0.5">{flag.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/rank-verification/${flag.flag_key}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ is_verified: !flag.is_verified }),
                      });
                      await refreshPublicData();
                      await loadTabData();
                    }}
                    className={`px-3 py-1.5 rounded font-semibold shrink-0 ${
                      flag.is_verified
                        ? 'bg-emerald-700 text-white'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {flag.is_verified ? 'Verified' : 'Verify'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 overflow-x-auto">
            <h2 className="font-display text-base font-bold text-slate-900">
              Edit 18-Rank Career Matrix (Versioned Audit History Retained)
            </h2>
            {editingRank && (
              <div className="p-4 rounded bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                <input
                  type="number"
                  placeholder="Total BV"
                  value={rankDraft.total_bv}
                  onChange={(e) => setRankDraft((d) => ({ ...d, total_bv: e.target.value }))}
                  className="px-2 py-1.5 border rounded"
                />
                <input
                  type="number"
                  placeholder="G1 BV"
                  value={rankDraft.weaker_g1_bv}
                  onChange={(e) => setRankDraft((d) => ({ ...d, weaker_g1_bv: e.target.value }))}
                  className="px-2 py-1.5 border rounded"
                />
                <input
                  type="number"
                  placeholder="G2 BV"
                  value={rankDraft.stronger_g2_bv}
                  onChange={(e) => setRankDraft((d) => ({ ...d, stronger_g2_bv: e.target.value }))}
                  className="px-2 py-1.5 border rounded"
                />
                <input
                  type="text"
                  placeholder="RSA Text"
                  value={rankDraft.rsa_compensation_text}
                  onChange={(e) =>
                    setRankDraft((d) => ({ ...d, rsa_compensation_text: e.target.value }))
                  }
                  className="px-2 py-1.5 border rounded"
                />
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/ranks/${editingRank}`, {
                      method: 'PUT',
                      body: JSON.stringify({
                        total_bv: Number(rankDraft.total_bv),
                        weaker_g1_bv: Number(rankDraft.weaker_g1_bv),
                        stronger_g2_bv: Number(rankDraft.stronger_g2_bv),
                        rsa_compensation_text: rankDraft.rsa_compensation_text,
                        tour_promotions: rankDraft.tour_promotions,
                      }),
                    });
                    setEditingRank(null);
                    showToast('Rank updated and previous version archived.', 'success');
                    await refreshPublicData();
                    await loadTabData();
                  }}
                  className="px-3 py-1.5 bg-[#B91C1C] text-white font-semibold rounded"
                >
                  Save {editingRank}
                </button>
              </div>
            )}

            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 px-2 text-left">Rank</th>
                  <th className="py-2 px-2 text-left">Title</th>
                  <th className="py-2 px-2 text-right">Total BV</th>
                  <th className="py-2 px-2 text-right">RSA</th>
                  <th className="py-2 px-2 text-left">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ranks.map((r) => (
                  <tr key={r.rank_code}>
                    <td className="py-2 px-2 font-mono-num font-bold">{r.rank_code}</td>
                    <td className="py-2 px-2">{r.title}</td>
                    <td className="py-2 px-2 text-right font-mono-num">
                      {r.total_bv.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2 px-2 text-right font-mono-num">{r.rsa_compensation_text}</td>
                    <td className="py-2 px-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRank(r.rank_code);
                          setRankDraft({
                            total_bv: String(r.total_bv),
                            weaker_g1_bv: String(r.weaker_g1_bv),
                            stronger_g2_bv: String(r.stronger_g2_bv),
                            rsa_compensation_text: r.rsa_compensation_text,
                            tour_promotions: r.tour_promotions,
                          });
                        }}
                        className="underline text-[#0B162C]"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {rankAudits.length > 0 && (
              <div className="pt-3 border-t border-slate-200 text-xs">
                <p className="font-semibold text-slate-700 mb-1">
                  Archived Rank Matrix Revisions ({rankAudits.length})
                </p>
                {rankAudits.map((a) => (
                  <p key={String(a.id)} className="font-mono-num text-[11px] text-slate-500">
                    {a.rank_code} modified at {a.changed_at} (previous snapshot preserved)
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'tours' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900">
            13 Tour Destinations Manager
          </h2>
          <div className="divide-y divide-slate-100 text-xs">
            {tours.map((tr) => (
              <div key={tr.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900">
                    {tr.sort_order}. {tr.destination} ({tr.rank_eligibility})
                  </p>
                  <p className="text-slate-500">
                    {tr.duration} · {tr.reward_status}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const nextStatus =
                      tr.reward_status === 'Approved Policy Active'
                        ? 'Pending Policy Verification'
                        : 'Approved Policy Active';
                    await apiRequest(`/api/admin/tours/${tr.id}`, {
                      method: 'PUT',
                      body: JSON.stringify({ reward_status: nextStatus }),
                    });
                    await refreshPublicData();
                  }}
                  className="px-3 py-1.5 border border-slate-300 rounded text-xs font-semibold hover:bg-slate-50"
                >
                  Toggle Policy Status
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'videos' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900">
            Video Tasks &amp; Google Ad Policy Hold Control
          </h2>
          <div className="divide-y divide-slate-100 text-xs">
            {videos.map((v) => (
              <div key={String(v.id)} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900">{v.title}</p>
                  <p className="text-slate-500">
                    {v.advertiser} · Google Ad: {v.is_google_ad ? 'Yes' : 'No'} · Policy Approved:{' '}
                    {v.policy_approved ? 'Yes' : 'No'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/videos/${v.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ policy_approved: !v.policy_approved }),
                    });
                    await loadTabData();
                  }}
                  className="px-3 py-1.5 bg-[#0B162C] text-white rounded text-xs font-semibold"
                >
                  Toggle Policy Approval
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'wallet' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiRequest('/api/admin/wallet/credit', {
                method: 'POST',
                body: JSON.stringify({
                  memberCode: creditMemberCode,
                  walletCategory: creditCategory,
                  amount: Number(creditAmount),
                  description: creditDesc,
                }),
              });
              showToast('Approved wallet credit recorded.', 'success');
              setCreditAmount('');
              setCreditDesc('');
              await loadTabData();
            }}
            className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
          >
            <h2 className="font-display text-base font-bold text-slate-900">
              Credit Member Wallet (Audited Server Transaction)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <input
                required
                placeholder="Member Code (e.g. WVDH100001)"
                value={creditMemberCode}
                onChange={(e) => setCreditMemberCode(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded"
              />
              <select
                value={creditCategory}
                onChange={(e) => setCreditCategory(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded bg-white"
              >
                <option value="retail_profit">Retail Profit</option>
                <option value="video_rewards">Approved Video Rewards</option>
                <option value="sponsor_bonus">Sponsor Bonus</option>
                <option value="binary_matching">Binary Matching</option>
                <option value="rank_rewards">Rank Rewards</option>
                <option value="approved_incentives">Approved Incentives</option>
              </select>
              <input
                type="number"
                required
                placeholder="Amount ₹"
                value={creditAmount}
                onChange={(e) => setCreditAmount(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded"
              />
              <input
                required
                placeholder="Audit Description"
                value={creditDesc}
                onChange={(e) => setCreditDesc(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-[#0B162C] text-white text-xs font-semibold rounded"
            >
              Credit Member Wallet
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-lg p-5 overflow-x-auto">
            <h2 className="font-display text-base font-bold text-slate-900 mb-3">
              Withdrawal Requests Approval
            </h2>
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 px-2 text-left">Member</th>
                  <th className="py-2 px-2 text-left">Wallet</th>
                  <th className="py-2 px-2 text-right">Amount</th>
                  <th className="py-2 px-2 text-left">Status</th>
                  <th className="py-2 px-2 text-left">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {withdrawals.map((w) => (
                  <tr key={String(w.id)}>
                    <td className="py-2 px-2 font-mono-num">
                      {w.member_code} ({w.full_name})
                    </td>
                    <td className="py-2 px-2">{w.wallet_category}</td>
                    <td className="py-2 px-2 text-right font-mono-num">₹{w.amount}</td>
                    <td className="py-2 px-2 font-semibold">{w.status}</td>
                    <td className="py-2 px-2 space-x-2">
                      {w.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              await apiRequest(`/api/admin/withdrawals/${w.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({
                                  status: 'paid',
                                  bank_reference: `UTR-${Date.now().toString().slice(-6)}`,
                                }),
                              });
                              await loadTabData();
                            }}
                            className="px-2 py-1 bg-emerald-700 text-white rounded text-[11px]"
                          >
                            Approve &amp; Mark Paid
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await apiRequest(`/api/admin/withdrawals/${w.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ status: 'rejected' }),
                              });
                              await loadTabData();
                            }}
                            className="px-2 py-1 bg-[#B91C1C] text-white rounded text-[11px]"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'kyc' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900">
            Confidential KYC &amp; Nominee Verification Queue
          </h2>
          <div className="divide-y divide-slate-200 text-xs">
            {kycList.map((k) => (
              <div key={String(k.id)} className="py-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono-num font-bold text-[#B91C1C] mr-2">
                      {k.member_code}
                    </span>
                    <span className="font-semibold text-slate-900">{k.full_name}</span>
                    <span className="text-slate-500 ml-2">
                      PAN: {k.pan_masked || '—'} · Aadhaar: {k.aadhaar_masked || '—'} · Bank:{' '}
                      {k.bank_name || '—'} ({k.account_masked || '—'})
                    </span>
                  </div>
                  <span className="font-semibold uppercase">{k.status}</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {['pan_file_path', 'id_file_path', 'address_file_path', 'bank_file_path'].map(
                    (fKey) =>
                      k[fKey] ? (
                        <button
                          key={fKey}
                          type="button"
                          onClick={() => openProtectedKycFile(String(k[fKey]))}
                          className="px-2.5 py-1 border border-slate-300 rounded text-[11px] hover:bg-slate-50"
                        >
                          Download {fKey.replace('_file_path', '').toUpperCase()}
                        </button>
                      ) : null
                  )}
                </div>

                <div className="flex gap-2">
                  {(['approved', 'rejected', 'resubmit'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/api/admin/kyc/${k.member_id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ status: st, nominee_status: st }),
                        });
                        await loadTabData();
                      }}
                      className="px-3 py-1 bg-[#0B162C] text-white rounded text-[11px] capitalize"
                    >
                      Mark {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'tickets' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900">Support Tickets</h2>
          <div className="divide-y divide-slate-200 text-xs">
            {tickets.map((tItem) => (
              <div key={String(tItem.id)} className="py-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono-num font-bold text-[#B91C1C]">
                    {tItem.ticket_number} · {tItem.subject}
                  </span>
                  <span className="uppercase font-semibold">{tItem.status}</span>
                </div>
                <p className="text-slate-600">{tItem.message}</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Admin reply..."
                    value={ticketReplies[Number(tItem.id)] ?? String(tItem.admin_reply || '')}
                    onChange={(e) =>
                      setTicketReplies((prev) => ({ ...prev, [Number(tItem.id)]: e.target.value }))
                    }
                    className="flex-1 px-3 py-1.5 border border-slate-300 rounded"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/tickets/${tItem.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({
                          status: 'resolved',
                          admin_reply: ticketReplies[Number(tItem.id)] || 'Resolved by helpdesk.',
                        }),
                      });
                      await loadTabData();
                    }}
                    className="px-3 py-1.5 bg-[#0B162C] text-white rounded font-semibold"
                  >
                    Reply &amp; Resolve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-slate-900">
            BV Rules, Banner, Legal Verification &amp; Website Settings
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {[
              { key: 'binary_matching_rate_percent', label: 'Binary Matching Commission (%)' },
              { key: 'video_views_per_bv', label: 'Video Views Required Per 1 BV' },
              { key: 'google_ad_rewards_enabled', label: 'Google Ad Rewards Enabled (true/false)' },
              { key: 'require_senior_secret_code', label: 'Require Senior Secret Code (true/false)' },
              { key: 'mca_cin_verified', label: 'MCA CIN Verification (pending_verification/verified)' },
              { key: 'iso_verified', label: 'ISO 9001:2020 Verification (pending_verification/verified)' },
              { key: 'ds_rules_verified', label: 'Direct Selling Rules 2021 (pending_verification/verified)' },
              { key: 'hero_banner_subtext', label: 'Homepage Hero Subtext' },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-slate-600 font-medium mb-1">{field.label}</label>
                <input
                  type="text"
                  value={settingsDraft[field.key] ?? ''}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={async () => {
              await apiRequest('/api/admin/settings', {
                method: 'PUT',
                body: JSON.stringify(settingsDraft),
              });
              showToast('Website & ERP configuration saved.', 'success');
              await refreshPublicData();
            }}
            className="px-5 py-2.5 bg-[#B91C1C] text-white text-xs font-semibold rounded"
          >
            Save Configuration
          </button>
        </div>
      )}

      {tab === 'audit' && (
        <div className="space-y-6">
          {user.role === 'super_admin' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    SQLite Database Backups
                  </h2>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest('/api/admin/backups', { method: 'POST' });
                      showToast('SQLite backup created.', 'success');
                      await loadTabData();
                    }}
                    className="px-3 py-1.5 bg-[#0B162C] text-white text-xs font-semibold rounded"
                  >
                    Create Backup Now
                  </button>
                </div>
                <div className="text-xs divide-y divide-slate-100">
                  {backups.map((b) => (
                    <div key={b.filename} className="py-2 flex justify-between font-mono-num">
                      <span>{b.filename}</span>
                      <span>{Math.round(b.sizeBytes / 1024)} KB</span>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await apiRequest('/api/admin/accounts', {
                    method: 'POST',
                    body: JSON.stringify({
                      fullName: adminName,
                      email: adminEmail,
                      mobile: adminMobile,
                      password: adminPass,
                      role: adminRole,
                    }),
                  });
                  showToast('Staff account created.', 'success');
                  setAdminName('');
                  setAdminEmail('');
                  setAdminMobile('');
                  setAdminPass('');
                }}
                className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
              >
                <h2 className="font-display text-base font-bold text-slate-900">
                  Create Admin / Regional Manager Account
                </h2>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <input
                    required
                    placeholder="Full Name"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="px-3 py-2 border rounded"
                  />
                  <select
                    value={adminRole}
                    onChange={(e) => setAdminRole(e.target.value)}
                    className="px-3 py-2 border rounded bg-white"
                  >
                    <option value="admin">Admin</option>
                    <option value="regional_manager">Regional Manager</option>
                  </select>
                  <input
                    required
                    type="email"
                    placeholder="Email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="px-3 py-2 border rounded"
                  />
                  <input
                    required
                    placeholder="10-digit Mobile"
                    value={adminMobile}
                    onChange={(e) => setAdminMobile(e.target.value)}
                    className="px-3 py-2 border rounded"
                  />
                </div>
                <input
                  required
                  type="password"
                  minLength={8}
                  placeholder="Password (min 8 chars)"
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#B91C1C] text-white text-xs font-semibold rounded"
                >
                  Create Admin Staff
                </button>
              </form>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-lg p-5 overflow-x-auto">
            <h2 className="font-display text-base font-bold text-slate-900 mb-3">
              System Audit Logs ({auditLogs.length})
            </h2>
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 px-2 text-left">Time</th>
                  <th className="py-2 px-2 text-left">Actor</th>
                  <th className="py-2 px-2 text-left">Role</th>
                  <th className="py-2 px-2 text-left">Action</th>
                  <th className="py-2 px-2 text-left">Entity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={String(log.id)}>
                    <td className="py-2 px-2 font-mono-num text-slate-500">{log.created_at}</td>
                    <td className="py-2 px-2">{log.actor_email || 'System'}</td>
                    <td className="py-2 px-2">{log.actor_role || '—'}</td>
                    <td className="py-2 px-2 font-mono-num font-semibold">{log.action}</td>
                    <td className="py-2 px-2 font-mono-num">
                      {log.entity_type} {log.entity_id ? `#${log.entity_id}` : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
