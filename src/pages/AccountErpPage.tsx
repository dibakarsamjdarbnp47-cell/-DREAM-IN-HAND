import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  FileCheck,
  GitBranch,
  Shield,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { apiRequest } from '../lib/api.ts';
import { GraphicalBinaryTree } from '../components/BinaryTreeDiagram.tsx';
import type { BinaryTreeNode, RankRow } from '../types/index.ts';

interface DashboardData {
  member: {
    id: number;
    member_code: string;
    full_name: string;
    email: string;
    mobile: string;
    sponsor_member_code: string;
    sponsor_name: string | null;
    placement_side: string;
    city: string | null;
    pin_code: string | null;
    individual_bv: number;
    group1_bv: number;
    group2_bv: number;
    matching_bv: number;
    carry_forward_g1: number;
    carry_forward_g2: number;
    lifetime_bv: number;
    current_rank_code: string;
    kyc_status: string;
    photo_path: string | null;
    created_at: string;
  };
  rankEvaluation: {
    qualifiedRank: RankRow | null;
    nextRank: RankRow | null;
  };
  incomeHistory: Array<{
    id: number;
    wallet_category: string;
    tx_type: string;
    amount: number;
    status: string;
    description: string;
    created_at: string;
  }>;
  orders: Array<{
    id: number;
    order_number: string;
    total_paid: number;
    total_bv: number;
    payment_status: string;
    delivery_status: string;
    created_at: string;
  }>;
  videoCompletions: Array<{
    id: number;
    title: string;
    bv_awarded: number;
    created_at: string;
  }>;
  referrals: Array<{
    id: number;
    member_code: string;
    full_name: string;
    placement_side: string;
    current_rank_code: string;
    individual_bv: number;
    lifetime_bv: number;
  }>;
  kyc: {
    pan_masked: string | null;
    aadhaar_masked: string | null;
    bank_name: string | null;
    account_masked: string | null;
    ifsc_code: string | null;
    status: string;
    admin_remarks: string | null;
  } | null;
  nominee: {
    nominee_name: string;
    relationship: string | null;
    dob: string | null;
    mobile: string | null;
    verification_status: string;
    safeguard_rank_benefit: string | null;
    admin_remarks: string | null;
  } | null;
  rankHistory: Array<{
    id: number;
    previous_rank_code: string;
    new_rank_code: string;
    lifetime_bv_at_upgrade: number;
    achieved_at: string;
  }>;
  rewards: Array<{
    id: number;
    rank_code: string;
    reward_title: string;
    amount_or_value: string;
    eligibility_status: string;
    admin_notes: string | null;
  }>;
  bvHistory: Array<{
    id: number;
    source_type: string;
    bv_amount: number;
    leg: string;
    notes: string;
    created_at: string;
  }>;
}

interface WalletResponse {
  balances: Array<{
    category: string;
    availableBalance: number;
    pendingBalance: number;
  }>;
  transactions: Array<{
    id: number;
    wallet_category: string;
    tx_type: string;
    amount: number;
    status: string;
    description: string;
    created_at: string;
  }>;
  withdrawals: Array<{
    id: number;
    wallet_category: string;
    amount: number;
    bank_name: string;
    account_last4: string;
    status: string;
    bank_reference: string | null;
    created_at: string;
  }>;
}

const WALLET_LABELS: Record<string, string> = {
  retail_profit: 'Retail Profit',
  video_rewards: 'Approved Video Ad Rewards',
  sponsor_bonus: 'Sponsor Bonus',
  binary_matching: 'Binary Matching Bonus',
  rank_rewards: 'Rank Rewards',
  approved_incentives: 'Other Approved Incentives',
};

const SAFEGUARD_TIERS = [
  { rank: 'R-7 Topaz', benefit: '₹4,000/month Nominee Accidental Safeguard' },
  { rank: 'R-8 Emerald', benefit: '₹6,000/month Nominee Accidental Safeguard' },
  { rank: 'R-9 Ruby', benefit: '₹10,000/month Nominee Accidental Safeguard' },
  { rank: 'R-10 Opal', benefit: '₹15,000/month Nominee Accidental Safeguard' },
  { rank: 'R-11 Diamond', benefit: '₹25,000/month Nominee Accidental Safeguard' },
  { rank: 'R-18 Universal Crown Ambassador', benefit: '₹25,000/month Lifetime Nominee Pension' },
];

export const AccountErpPage: React.FC<{ initialTab?: 'overview' | 'wallet' | 'network' | 'kyc' }> = ({
  initialTab = 'overview',
}) => {
  const { user, navigate, showToast, tours } = useApp();
  const [tab, setTab] = useState<'overview' | 'wallet' | 'network' | 'kyc'>(initialTab);
  const [data, setData] = useState<DashboardData | null>(null);
  const [wallet, setWallet] = useState<WalletResponse | null>(null);
  const [tree, setTree] = useState<BinaryTreeNode | null>(null);
  const [treeError, setTreeError] = useState<string | null>(null);
  const [safeguardVerified, setSafeguardVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  // Withdrawal form
  const [wdCategory, setWdCategory] = useState('retail_profit');
  const [wdAmount, setWdAmount] = useState('');

  // KYC form
  const [panNumber, setPanNumber] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [nomineeName, setNomineeName] = useState('');
  const [nomineeRel, setNomineeRel] = useState('');
  const [nomineeDob, setNomineeDob] = useState('');
  const [nomineeMobile, setNomineeMobile] = useState('');
  const [panFile, setPanFile] = useState<File | null>(null);
  const [idFile, setIdFile] = useState<File | null>(null);
  const [addressFile, setAddressFile] = useState<File | null>(null);
  const [bankFile, setBankFile] = useState<File | null>(null);
  const [nomineeIdFile, setNomineeIdFile] = useState<File | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const loadAll = async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (user.memberId) {
        const [dashRes, walletRes, treeRes, kycRes] = await Promise.all([
          apiRequest<DashboardData>('/api/members/dashboard'),
          apiRequest<WalletResponse>('/api/wallet'),
          apiRequest<{ tree: BinaryTreeNode | null }>('/api/members/network-tree'),
          apiRequest<{ safeguardFlags: Array<{ is_verified: number }> }>('/api/kyc'),
        ]);
        setData(dashRes);
        setWallet(walletRes);
        setTree(treeRes.tree);
        setSafeguardVerified(
          kycRes.safeguardFlags.length > 0 && kycRes.safeguardFlags.every((f) => f.is_verified === 1)
        );
      } else if (['super_admin', 'admin', 'regional_manager'].includes(user.role)) {
        const treeRes = await apiRequest<{ tree: BinaryTreeNode | null }>('/api/members/network-tree');
        setTree(treeRes.tree);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load ERP data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, [user]);

  const handleSearchTree = async (code: string) => {
    setTreeError(null);
    try {
      const q = code ? `?rootCode=${encodeURIComponent(code)}` : '';
      const res = await apiRequest<{ tree: BinaryTreeNode | null }>(`/api/members/network-tree${q}`);
      setTree(res.tree);
    } catch (err) {
      setTreeError(err instanceof Error ? err.message : 'Access denied or member not found.');
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ message: string }>('/api/wallet/withdraw', {
        method: 'POST',
        body: JSON.stringify({ walletCategory: wdCategory, amount: Number(wdAmount) }),
      });
      showToast(res.message, 'success');
      setWdAmount('');
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Withdrawal failed.', 'error');
    }
  };

  const handleKycSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      if (panNumber) fd.append('panNumber', panNumber);
      if (aadhaarNumber) fd.append('aadhaarNumber', aadhaarNumber);
      if (bankName) fd.append('bankName', bankName);
      if (accountNumber) fd.append('accountNumber', accountNumber);
      if (ifscCode) fd.append('ifscCode', ifscCode);
      if (nomineeName) fd.append('nomineeName', nomineeName);
      if (nomineeRel) fd.append('nomineeRelationship', nomineeRel);
      if (nomineeDob) fd.append('nomineeDob', nomineeDob);
      if (nomineeMobile) fd.append('nomineeMobile', nomineeMobile);
      if (panFile) fd.append('panFile', panFile);
      if (idFile) fd.append('idFile', idFile);
      if (addressFile) fd.append('addressFile', addressFile);
      if (bankFile) fd.append('bankFile', bankFile);
      if (nomineeIdFile) fd.append('nomineeIdFile', nomineeIdFile);

      const res = await apiRequest<{ message: string }>('/api/kyc/submit', {
        method: 'POST',
        body: fd,
      });
      showToast(res.message, 'success');
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'KYC submission failed.', 'error');
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Member ERP &amp; Account Portal
        </h1>
        <p className="text-sm text-slate-600">
          Please sign in to access your private Member ID dashboard, BV ledger, binary network, wallets, and KYC center.
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('login')}
            className="px-5 py-2.5 bg-[#0B162C] text-white text-xs font-semibold rounded"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => navigate('join')}
            className="px-5 py-2.5 bg-[#B91C1C] text-white text-xs font-semibold rounded"
          >
            Join Free
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-sm text-slate-500">
        Loading Member ERP Workspace...
      </div>
    );
  }

  if (!user.memberId) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2">
          <h1 className="font-display text-xl font-bold text-slate-900">
            Account: {user.full_name} ({user.role})
          </h1>
          <p className="text-xs text-slate-600">
            This account does not have a distributor binary node attached.
            {['super_admin', 'admin', 'regional_manager'].includes(user.role)
              ? ' Use the Admin Control Panel for governance or inspect the network tree below.'
              : ' Visit the Product Storefront to manage your customer orders.'}
          </p>
          <div className="flex gap-3 pt-2">
            {['super_admin', 'admin', 'regional_manager'].includes(user.role) && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="px-4 py-2 bg-[#B91C1C] text-white text-xs font-semibold rounded"
              >
                Open Admin Panel
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('product')}
              className="px-4 py-2 bg-[#0B162C] text-white text-xs font-semibold rounded"
            >
              Product Storefront
            </button>
          </div>
        </div>
        {['super_admin', 'admin', 'regional_manager'].includes(user.role) && (
          <GraphicalBinaryTree tree={tree} onSearchCode={handleSearchTree} error={treeError} />
        )}
      </div>
    );
  }

  if (!data) return null;

  const { member, rankEvaluation } = data;
  const nextRank = rankEvaluation.nextRank;
  const g1Target = nextRank?.weaker_g1_bv || 200;
  const g2Target = nextRank?.stronger_g2_bv || 200;
  const g1Pct = Math.min(100, Math.round((member.group1_bv / Math.max(1, g1Target)) * 100));
  const g2Pct = Math.min(100, Math.round((member.group2_bv / Math.max(1, g2Target)) * 100));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header Summary */}
      <div className="bg-[#0B162C] text-white rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {member.photo_path ? (
            <img
              src={`/api/members/photo/${member.photo_path}`}
              alt={member.full_name}
              className="w-14 h-14 rounded-lg object-cover border border-amber-400/50"
            />
          ) : (
            <div className="w-14 h-14 rounded-lg bg-white/10 flex items-center justify-center font-display font-bold text-lg text-amber-300">
              {member.full_name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-mono-num text-xs text-amber-300">
              {member.member_code} · Rank: {member.current_rank_code}
              {rankEvaluation.qualifiedRank ? ` (${rankEvaluation.qualifiedRank.title})` : ' (Pre-Associate)'}
            </p>
            <h1 className="font-display text-2xl font-bold">{member.full_name}</h1>
            <p className="text-xs text-slate-300">
              Sponsor: {member.sponsor_member_code || 'CORPORATE'}{' '}
              {member.sponsor_name ? `(${member.sponsor_name})` : ''} · KYC: {member.kyc_status}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'ERP Overview', icon: Award },
            { id: 'wallet', label: 'Wallets & Payouts', icon: Wallet },
            { id: 'network', label: 'Binary Network', icon: GitBranch },
            { id: 'kyc', label: 'KYC & Nominee', icon: FileCheck },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold transition-colors ${
                tab === item.id
                  ? 'bg-[#B91C1C] text-white'
                  : 'bg-white/10 text-slate-200 hover:bg-white/15'
              }`}
            >
              <item.icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="space-y-8">
          {/* BV KPI Strip (Items 4-10) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Individual BV', val: member.individual_bv },
              { label: 'Group 1 BV (40%)', val: member.group1_bv },
              { label: 'Group 2 BV (60%)', val: member.group2_bv },
              { label: 'Matching BV', val: member.matching_bv },
              {
                label: 'Carry Forward (G1/G2)',
                val: `${member.carry_forward_g1} / ${member.carry_forward_g2}`,
              },
              { label: 'Lifetime BV', val: member.lifetime_bv },
            ].map((k) => (
              <div key={k.label} className="bg-white border border-slate-200 rounded-lg p-4">
                <p className="text-[11px] text-slate-500">{k.label}</p>
                <p className="font-mono-num text-lg font-bold text-slate-900 mt-1">
                  {typeof k.val === 'number' ? k.val.toLocaleString('en-IN') : k.val}
                </p>
              </div>
            ))}
          </div>

          {/* Rank Progress & Next Rank Target */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Rank Progression &amp; G1/G2 Targets
                </h2>
                <p className="text-xs text-slate-500">
                  Next Rank Target:{' '}
                  {nextRank
                    ? `${nextRank.rank_code} ${nextRank.title} (${nextRank.total_bv.toLocaleString('en-IN')} Total BV)`
                    : 'Top Rank R-18 Achieved'}
                </p>
              </div>
              <span className="font-mono-num text-xs font-semibold text-[#B91C1C]">
                Current: {member.current_rank_code}
              </span>
            </div>

            {nextRank && nextRank.rank_order > 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Group 1 Progress (40% Target: {nextRank.weaker_g1_label})</span>
                    <span className="font-mono-num font-semibold">{g1Pct}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded overflow-hidden">
                    <div className="h-full bg-[#B91C1C]" style={{ width: `${g1Pct}%` }} />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Group 2 Progress (60% Target: {nextRank.stronger_g2_label})</span>
                    <span className="font-mono-num font-semibold">{g2Pct}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded overflow-hidden">
                    <div className="h-full bg-[#0B162C]" style={{ width: `${g2Pct}%` }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Rewards, Tour Eligibility & Rank History */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Reward &amp; Tour Eligibility Status
              </h3>
              {data.rewards.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No rank milestone rewards unlocked yet. Achieve 200 Individual BV for R-1 Associate.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {data.rewards.map((rw) => (
                    <div key={rw.id} className="py-2.5 flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">{rw.reward_title}</p>
                        <p className="text-slate-500">{rw.amount_or_value}</p>
                      </div>
                      <span className="font-semibold text-amber-700 whitespace-nowrap">
                        {rw.eligibility_status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-700 mb-1">Tour Qualification Summary</p>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                  {tours.slice(0, 4).map((tr) => (
                    <div key={tr.id} className="p-2 rounded bg-slate-50 border border-slate-100">
                      <span className="font-semibold">{tr.destination}</span> · {tr.rank_eligibility} (
                      {member.lifetime_bv >= tr.required_bv ? 'BV Met' : 'In Progress'})
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Direct Referral Members ({data.referrals.length})
                </h3>
                <Users className="w-4 h-4 text-slate-400" />
              </div>
              {data.referrals.length === 0 ? (
                <p className="text-xs text-slate-500">No direct referrals registered yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2 px-2 text-left">ID</th>
                        <th className="py-2 px-2 text-left">Name</th>
                        <th className="py-2 px-2 text-left">Leg</th>
                        <th className="py-2 px-2 text-right">Ind BV</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.referrals.map((ref) => (
                        <tr key={ref.id}>
                          <td className="py-2 px-2 font-mono-num font-semibold text-[#B91C1C]">
                            {ref.member_code}
                          </td>
                          <td className="py-2 px-2">{ref.full_name}</td>
                          <td className="py-2 px-2">{ref.placement_side}</td>
                          <td className="py-2 px-2 text-right font-mono-num">{ref.individual_bv}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Orders, Video Tasks & BV Ledger */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Recent BV Transactions
              </h3>
              {data.bvHistory.length === 0 ? (
                <p className="text-xs text-slate-500">No BV transactions recorded yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs max-h-64 overflow-y-auto">
                  {data.bvHistory.map((b) => (
                    <div key={b.id} className="py-2 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-medium text-slate-900">{b.notes}</p>
                        <p className="text-[11px] text-slate-500">
                          {b.source_type} · {b.leg} · {b.created_at}
                        </p>
                      </div>
                      <span className="font-mono-num font-semibold text-emerald-700">
                        +{b.bv_amount} BV
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Rank Achievement &amp; RSA History
              </h3>
              {data.rankHistory.length === 0 ? (
                <p className="text-xs text-slate-500">No rank upgrades recorded yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {data.rankHistory.map((rh) => (
                    <div key={rh.id} className="py-2 flex items-center justify-between">
                      <span>
                        {rh.previous_rank_code} → <strong>{rh.new_rank_code}</strong>
                      </span>
                      <span className="font-mono-num text-slate-500">
                        {rh.lifetime_bv_at_upgrade} BV · {rh.achieved_at}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'wallet' && wallet && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {wallet.balances.map((b) => (
              <div key={b.category} className="bg-white border border-slate-200 rounded-lg p-5 space-y-1">
                <p className="text-xs font-semibold text-slate-500">
                  {WALLET_LABELS[b.category] || b.category}
                </p>
                <p className="font-mono-num text-2xl font-bold text-[#0B162C]">
                  ₹{b.availableBalance.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-slate-500 font-mono-num">
                  Pending: ₹{b.pendingBalance.toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleWithdraw}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">
                Submit Withdrawal Request
              </h2>
              <p className="text-xs text-slate-500">
                Requires approved KYC &amp; bank details. Balances are server-calculated and auditable.
              </p>
              <select
                value={wdCategory}
                onChange={(e) => setWdCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white"
              >
                {Object.entries(WALLET_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="100"
                step="0.01"
                required
                placeholder="Amount in INR (Min ₹100)"
                value={wdAmount}
                onChange={(e) => setWdAmount(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-num border border-slate-300 rounded"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold rounded"
              >
                Request Bank Payout
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Bank Transfer &amp; Withdrawal History
              </h2>
              {wallet.withdrawals.length === 0 ? (
                <p className="text-xs text-slate-500">No withdrawal requests submitted yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2 px-2 text-left">Category</th>
                        <th className="py-2 px-2 text-right">Amount</th>
                        <th className="py-2 px-2 text-left">Bank</th>
                        <th className="py-2 px-2 text-left">Status</th>
                        <th className="py-2 px-2 text-left">UTR / Ref</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {wallet.withdrawals.map((w) => (
                        <tr key={w.id}>
                          <td className="py-2 px-2">{WALLET_LABELS[w.wallet_category] || w.wallet_category}</td>
                          <td className="py-2 px-2 text-right font-mono-num font-semibold">
                            ₹{w.amount}
                          </td>
                          <td className="py-2 px-2 font-mono-num">
                            {w.bank_name} (..{w.account_last4})
                          </td>
                          <td className="py-2 px-2 font-semibold">{w.status}</td>
                          <td className="py-2 px-2 font-mono-num">{w.bank_reference || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Auditable Wallet Transaction Ledger
            </h2>
            {wallet.transactions.length === 0 ? (
              <p className="text-xs text-slate-500">No wallet transactions recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-2 px-2 text-left">Wallet</th>
                      <th className="py-2 px-2 text-left">Type</th>
                      <th className="py-2 px-2 text-right">Amount</th>
                      <th className="py-2 px-2 text-left">Status</th>
                      <th className="py-2 px-2 text-left">Description</th>
                      <th className="py-2 px-2 text-left">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {wallet.transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="py-2 px-2">{WALLET_LABELS[tx.wallet_category] || tx.wallet_category}</td>
                        <td className="py-2 px-2 uppercase font-semibold">{tx.tx_type}</td>
                        <td className="py-2 px-2 text-right font-mono-num">₹{tx.amount}</td>
                        <td className="py-2 px-2">{tx.status}</td>
                        <td className="py-2 px-2">{tx.description}</td>
                        <td className="py-2 px-2 font-mono-num text-slate-500">{tx.created_at}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'network' && (
        <GraphicalBinaryTree tree={tree} onSearchCode={handleSearchTree} error={treeError} />
      )}

      {tab === 'kyc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleKycSubmit}
            className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  KYC &amp; Nominee Verification Center
                </h2>
                <p className="text-xs text-slate-500">
                  Status: <span className="font-semibold uppercase text-[#B91C1C]">{data.kyc?.status || 'pending'}</span>
                  {data.kyc?.admin_remarks ? ` · Remarks: ${data.kyc.admin_remarks}` : ''}
                </p>
              </div>
              <Shield className="w-5 h-5 text-[#0B162C]" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1">
                  PAN Number {data.kyc?.pan_masked ? `(Saved: ${data.kyc.pan_masked})` : ''}
                </label>
                <input
                  type="text"
                  placeholder="ABCDE1234F"
                  value={panNumber}
                  onChange={(e) => setPanNumber(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">
                  Aadhaar Number {data.kyc?.aadhaar_masked ? `(Saved: ${data.kyc.aadhaar_masked})` : ''}
                </label>
                <input
                  type="text"
                  placeholder="12-digit Aadhaar"
                  value={aadhaarNumber}
                  onChange={(e) => setAadhaarNumber(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Bank Name</label>
                <input
                  type="text"
                  placeholder={data.kyc?.bank_name || 'Bank Name'}
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">
                  Account Number {data.kyc?.account_masked ? `(Saved: ${data.kyc.account_masked})` : ''}
                </label>
                <input
                  type="text"
                  placeholder="Bank Account Number"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">IFSC Code</label>
                <input
                  type="text"
                  placeholder={data.kyc?.ifsc_code || 'IFSC Code'}
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Nominee Full Name</label>
                <input
                  type="text"
                  placeholder={data.nominee?.nominee_name || 'Nominee Name'}
                  value={nomineeName}
                  onChange={(e) => setNomineeName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Nominee Relationship</label>
                <input
                  type="text"
                  placeholder={data.nominee?.relationship || 'Spouse / Parent / Child'}
                  value={nomineeRel}
                  onChange={(e) => setNomineeRel(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Nominee Mobile / DOB</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={nomineeDob}
                    onChange={(e) => setNomineeDob(e.target.value)}
                    className="px-2 py-2 text-xs border border-slate-300 rounded"
                  />
                  <input
                    type="tel"
                    placeholder="Mobile"
                    value={nomineeMobile}
                    onChange={(e) => setNomineeMobile(e.target.value)}
                    className="px-2 py-2 text-xs border border-slate-300 rounded"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-200">
              {[
                { label: 'PAN Document', file: panFile, set: setPanFile },
                { label: 'Identity Proof', file: idFile, set: setIdFile },
                { label: 'Address Proof', file: addressFile, set: setAddressFile },
                { label: 'Bank Proof / Cheque', file: bankFile, set: setBankFile },
                { label: 'Nominee ID Proof', file: nomineeIdFile, set: setNomineeIdFile },
              ].map((u) => (
                <label
                  key={u.label}
                  className="flex items-center justify-between px-3 py-2 border border-dashed border-slate-300 rounded cursor-pointer hover:bg-slate-50"
                >
                  <span className="truncate">{u.file ? u.file.name : `Upload ${u.label}`}</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    className="hidden"
                    onChange={(e) => u.set(e.target.files?.[0] || null)}
                  />
                </label>
              ))}
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold rounded"
            >
              Submit Encrypted KYC &amp; Nominee Records
            </button>
          </form>

          {/* Accidental Death Safeguard Scheme */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Accidental Death Safeguard &amp; Nominee Scheme
              </h2>
              {safeguardVerified ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              )}
            </div>

            <div className="p-3 rounded bg-amber-50 border border-amber-200 text-xs text-amber-950">
              {safeguardVerified
                ? 'Administrator Verified Corporate Benefit Schedule. Note: This corporate welfare scheme is not an insurance policy unless legally authorized.'
                : 'Pending Administrator Verification: Rank-wise nominee safeguard benefits and the R-18 Lifetime Nominee Pension require written scheme verification by the administrator before activation. This is not an insurance product unless legally licensed.'}
            </div>

            {safeguardVerified ? (
              <div className="divide-y divide-slate-100 text-xs">
                {SAFEGUARD_TIERS.map((tier) => (
                  <div key={tier.rank} className="py-2.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0B162C]">{tier.rank}</span>
                    <span className="text-slate-700 text-right">{tier.benefit}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Rank-wise benefit amounts will become active here once the Administrator verifies the written Nominee Safeguard &amp; Pension scheme documents.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
