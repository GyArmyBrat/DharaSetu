import React from 'react';
import { STATE_STATS } from '../data';
import { StateStats } from '../types';
import { ShieldCheck, AlertTriangle, RefreshCw, Layers } from 'lucide-react';

interface StateMetricsProps {
  selectedState: string | null;
  onSelectState: (stateName: string) => void;
}

export default function StateMetrics({ selectedState, onSelectState }: StateMetricsProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-serif font-semibold text-[#F1F1F1] flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#C5A059]" />
          State Governance Ledgers
        </h2>
        <span className="text-xs bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/30 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
          <span className="w-1.5 h-1.5 bg-[#10B981] rounded-full animate-pulse"></span>
          6 States Synced on Consensus Net
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {STATE_STATS.map((state: StateStats) => {
          const isSelected = selectedState === state.name;
          const disputeRate = ((state.activeDisputes / state.totalRecords) * 100).toFixed(2);
          
          return (
            <div
              key={state.code}
              onClick={() => onSelectState(state.name)}
              className={`cursor-pointer transition-all duration-300 p-5 rounded-xl border text-left ${
                isSelected
                  ? 'bg-[#1A1A1B] border-[#C5A059] text-white shadow-lg scale-[1.02]'
                  : 'bg-[#141415] border-[#2A2A2A] hover:border-[#888888]/45 hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md font-bold uppercase ${
                    isSelected ? 'bg-[#2A2A2A] text-[#C5A059]' : 'bg-[#1C1C1E] text-[#888888]'
                  }`}>
                    IN-{state.code}
                  </span>
                  <h3 className={`text-lg font-serif font-bold mt-1.5 ${
                    isSelected ? 'text-[#F1F1F1]' : 'text-[#E5E5E5]'
                  }`}>
                    {state.name}
                  </h3>
                </div>
                <div className={`p-2 rounded-lg ${isSelected ? 'bg-[#2A2A2A]' : 'bg-[#1C1C1E]'}`}>
                  <ShieldCheck className={`w-5 h-5 ${isSelected ? 'text-[#C5A059]' : 'text-[#C5A059]/70'}`} />
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex justify-between text-xs">
                  <span className={isSelected ? 'text-[#888888]' : 'text-[#666666]'}>Land Registry Nodes</span>
                  <span className="font-semibold font-mono">{(state.totalRecords / 1000000).toFixed(2)}M plots</span>
                </div>
                
                <div className="flex justify-between text-xs">
                  <span className={isSelected ? 'text-[#888888]' : 'text-[#666666]'}>Registry Integrity</span>
                  <span className="font-semibold text-[#C5A059]">
                    {state.verifiedPercentage}% Verified
                  </span>
                </div>

                <div className="flex justify-between text-xs">
                  <span className={isSelected ? 'text-[#888888]' : 'text-[#666666]'}>Active Court Disputes</span>
                  <span className="font-semibold text-rose-500 flex items-center gap-1 font-mono">
                    <AlertTriangle className="w-3 h-3" />
                    {state.activeDisputes.toLocaleString()} ({disputeRate}%)
                  </span>
                </div>

                <div className="flex justify-between text-xs">
                  <span className={isSelected ? 'text-[#888888]' : 'text-[#666666]'}>Pending Mutation Logs</span>
                  <span className="font-semibold text-amber-500 flex items-center gap-1 font-mono">
                    <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: '6s' }} />
                    {state.pendingMutations.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Hotspots indicator */}
              <div className={`mt-4 pt-3 border-t text-[11px] ${
                isSelected ? 'border-[#2A2A2A]' : 'border-[#2A2A2A]/50'
              }`}>
                <span className={`font-medium ${isSelected ? 'text-[#888888]' : 'text-[#666666]'}`}>
                  Dispute Hotspots: 
                </span>
                <span className={`font-mono ml-1 ${isSelected ? 'text-[#F1F1F1]' : 'text-[#888888]'}`}>
                  {state.disputeHotspots.slice(0, 3).join(', ')}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
