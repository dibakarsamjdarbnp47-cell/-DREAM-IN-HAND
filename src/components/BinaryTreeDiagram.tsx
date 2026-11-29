import React, { useState } from 'react';
import { Calculator, GitBranch, Search } from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import type { BinaryTreeNode, RankRow } from '../types/index.ts';

interface CalcResult {
  qualifiedRank: RankRow | null;
  nextRank: RankRow | null;
  weakerBv: number;
  strongerBv: number;
  totalCombinedBv: number;
  separateBinaryMatchingPreview: {
    matchedPairBv: number;
    configuredRatePercent: number;
    estimatedMatchingVolumeValue: number;
    note: string;
  };
}

export const DualLegCalculator: React.FC = () => {
  const [individualBv, setIndividualBv] = useState('200');
  const [group1Bv, setGroup1Bv] = useState('8000');
  const [group2Bv, setGroup2Bv] = useState('12000');
  const [result, setResult] = useState<CalcResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiRequest<CalcResult>('/api/public/calculate-rank', {
        method: 'POST',
        body: JSON.stringify({
          individualBv: Number(individualBv) || 0,
          group1Bv: Number(group1Bv) || 0,
          group2Bv: Number(group2Bv) || 0,
        }),
      });
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Dual-Leg Rank &amp; Binary BV Calculator
          </h3>
          <p className="text-xs text-slate-500">
            Evaluates rank qualification against the 40% Weaker G1 : 60% Stronger G2 matrix (Min 200 Individual BV) and previews admin-configured binary matching separately.
          </p>
        </div>
      </div>

      <form onSubmit={handleCalculate} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Individual BV (Min 200)
          </label>
          <input
            type="number"
            min="0"
            value={individualBv}
            onChange={(e) => setIndividualBv(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono-num border border-slate-300 rounded focus:outline-none focus:border-[#0B162C]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Group 1 BV (40% Weaker Leg)
          </label>
          <input
            type="number"
            min="0"
            value={group1Bv}
            onChange={(e) => setGroup1Bv(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono-num border border-slate-300 rounded focus:outline-none focus:border-[#0B162C]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Group 2 BV (60% Stronger Leg)
          </label>
          <input
            type="number"
            min="0"
            value={group2Bv}
            onChange={(e) => setGroup2Bv(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono-num border border-slate-300 rounded focus:outline-none focus:border-[#0B162C]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0B162C] hover:bg-[#16274a] text-white text-sm font-semibold rounded transition-colors min-h-[40px]"
        >
          <Calculator className="w-4 h-4 text-amber-400" />
          <span>{loading ? 'Calculating...' : 'Calculate Rank'}</span>
        </button>
      </form>

      {result && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <p className="text-xs font-semibold text-slate-500">40:60 Rank Qualification Result</p>
            {result.qualifiedRank ? (
              <>
                <p className="font-display text-xl font-bold text-[#0B162C]">
                  {result.qualifiedRank.rank_code} · {result.qualifiedRank.title}
                </p>
                <p className="text-xs text-slate-600">
                  RSA Compensation (Proposed):{' '}
                  <span className="font-semibold text-slate-900">
                    {result.qualifiedRank.rsa_compensation_text}
                  </span>
                </p>
                <p className="text-xs text-slate-600">{result.qualifiedRank.tour_promotions}</p>
              </>
            ) : (
              <p className="text-sm font-semibold text-[#B91C1C]">
                Below R-1 Associate (Requires minimum 200 Individual BV)
              </p>
            )}
            {result.nextRank && (
              <p className="text-xs text-slate-500 pt-1 border-t border-slate-200">
                Next Target: <span className="font-semibold">{result.nextRank.rank_code} {result.nextRank.title}</span>{' '}
                ({result.nextRank.total_bv.toLocaleString('en-IN')} Total BV ·{' '}
                {result.nextRank.weaker_g1_label} / {result.nextRank.stronger_g2_label})
              </p>
            )}
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <p className="text-xs font-semibold text-slate-500">
              Separate Admin-Configured Binary Matching Preview
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-slate-500">Matched Volume</p>
                <p className="font-mono-num text-base font-bold text-slate-900">
                  {result.separateBinaryMatchingPreview.matchedPairBv.toLocaleString('en-IN')} BV
                </p>
              </div>
              <div>
                <p className="text-slate-500">
                  Configured Rate ({result.separateBinaryMatchingPreview.configuredRatePercent}%)
                </p>
                <p className="font-mono-num text-base font-bold text-emerald-700">
                  ₹{result.separateBinaryMatchingPreview.estimatedMatchingVolumeValue.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              {result.separateBinaryMatchingPreview.note}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

const TreeNodeBox: React.FC<{
  node: BinaryTreeNode | null;
  label: string;
  onSelect: (memberCode: string) => void;
}> = ({ node, label, onSelect }) => {
  if (!node) {
    return (
      <div className="border border-dashed border-slate-300 rounded-lg p-3 text-center bg-slate-50/70 min-w-[160px]">
        <p className="text-[11px] font-medium text-slate-400">{label} Slot Open</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-3">
      <button
        type="button"
        onClick={() => onSelect(node.memberCode)}
        className="w-full max-w-[230px] text-left border border-slate-200 hover:border-[#0B162C] bg-white rounded-lg p-3 transition-colors shadow-xs"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-num text-xs font-bold text-[#B91C1C]">{node.memberCode}</span>
          <span className="text-[11px] font-semibold text-[#0B162C]">{node.rankCode}</span>
        </div>
        <p className="text-xs font-semibold text-slate-900 truncate mt-0.5">{node.fullName}</p>
        <div className="grid grid-cols-3 gap-1 mt-2 pt-2 border-t border-slate-100 text-[10px] font-mono-num text-slate-600">
          <span>Ind: {node.individualBv}</span>
          <span>G1: {node.group1Bv}</span>
          <span>G2: {node.group2Bv}</span>
        </div>
      </button>

      {(node.leftChild || node.rightChild) && (
        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200 w-full">
          <div className="flex flex-col items-center">
            <span className="text-[10px] text-slate-500 mb-1">G1 · Left</span>
            <TreeNodeBox node={node.leftChild} label="Left" onSelect={onSelect} />
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] text-slate-500 mb-1">G2 · Right</span>
            <TreeNodeBox node={node.rightChild} label="Right" onSelect={onSelect} />
          </div>
        </div>
      )}
    </div>
  );
};

export const GraphicalBinaryTree: React.FC<{
  tree: BinaryTreeNode | null;
  onSearchCode: (code: string) => void;
  error?: string | null;
}> = ({ tree, onSearchCode, error }) => {
  const [searchInput, setSearchInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchCode(searchInput.trim());
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-[#0B162C]" />
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Dual-Leg Binary Network Tree
            </h3>
            <p className="text-xs text-slate-500">
              Group 1 (Left · 40% Weaker Leg Target) &amp; Group 2 (Right · 60% Stronger Leg Target)
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search Member ID (e.g. WVDH100001)"
            className="px-3 py-1.5 text-xs border border-slate-300 rounded focus:outline-none focus:border-[#0B162C]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#0B162C] text-white rounded"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Inspect</span>
          </button>
        </form>
      </div>

      {error && (
        <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-[#B91C1C]">
          {error}
        </div>
      )}

      {!tree ? (
        <div className="py-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-700">No network tree data available yet.</p>
          <p className="text-xs text-slate-500">
            Once members register into Group 1 (Left) or Group 2 (Right), the live binary hierarchy appears here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto py-2">
          <div className="min-w-[680px] flex justify-center">
            <TreeNodeBox node={tree} label="Root" onSelect={onSearchCode} />
          </div>
        </div>
      )}
    </div>
  );
};
