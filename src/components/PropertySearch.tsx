import React, { useState } from 'react';
import { SEED_LAND_RECORDS } from '../data';
import { LandRecord } from '../types';
import { Search, CheckCircle2, AlertTriangle, Lock, ShieldAlert, Check, Calendar, MapPin, Hash, User } from 'lucide-react';

interface PropertySearchProps {
  initialStateFilter: string | null;
}

export default function PropertySearch({ initialStateFilter }: PropertySearchProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [stateFilter, setStateFilter] = useState<string>(initialStateFilter || 'All');
  const [selectedRecord, setSelectedRecord] = useState<LandRecord | null>(SEED_LAND_RECORDS[0]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationSuccess, setVerificationSuccess] = useState(false);

  // Update filter when state metrics changes selected state
  React.useEffect(() => {
    if (initialStateFilter) {
      setStateFilter(initialStateFilter);
    }
  }, [initialStateFilter]);

  const filteredRecords = SEED_LAND_RECORDS.filter(record => {
    const matchesState = stateFilter === 'All' || record.state === stateFilter;
    const matchesSearch = 
      record.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.khasraNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.village.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesState && matchesSearch;
  });

  const handleVerifyProof = () => {
    setIsVerifying(true);
    setVerificationSuccess(false);
    setTimeout(() => {
      setIsVerifying(false);
      setVerificationSuccess(true);
    }, 1200);
  };

  const getStatusBadge = (status: LandRecord['status']) => {
    switch (status) {
      case 'VERIFIED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
            Verified Clean Title
          </span>
        );
      case 'MUTATION_PENDING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse"></span>
            Mutation Pending (Dakhil-Kharij)
          </span>
        );
      case 'DISPUTED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
            Disputed Deed
          </span>
        );
      case 'LOCKED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#1A1A1B] text-slate-300 border border-[#2A2A2A]">
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            Registry Locked
          </span>
        );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Search Sidebar */}
      <div className="lg:col-span-5 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 shadow-sm space-y-4">
        <h3 className="text-lg font-serif font-semibold text-[#F1F1F1]">
          Search Lands & Titles
        </h3>

        <div className="space-y-3">
          {/* State Filter dropdown */}
          <div>
            <label className="block text-xs font-medium text-[#888888] mb-1">State Jurisdiction</label>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full text-sm bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2 text-[#E5E5E5] focus:outline-none focus:ring-1 focus:ring-[#C5A059] focus:border-[#C5A059]"
            >
              <option value="All">All States (Consensus Ledger)</option>
              <option value="Uttar Pradesh">Uttar Pradesh (UP)</option>
              <option value="Bihar">Bihar (BR)</option>
              <option value="Jharkhand">Jharkhand (JH)</option>
              <option value="Madhya Pradesh">Madhya Pradesh (MP)</option>
              <option value="Rajasthan">Rajasthan (RJ)</option>
              <option value="Chhattisgarh">Chhattisgarh (CG)</option>
            </select>
          </div>

          {/* Text Input Search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-[#666666]" />
            <input
              type="text"
              placeholder="Search by Khasra No, Owner, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-sm pl-10 pr-4 py-2 bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg text-[#E5E5E5] placeholder-[#666666] focus:outline-none focus:ring-1 focus:ring-[#C5A059] focus:border-[#C5A059]"
            />
          </div>
        </div>

        {/* Property List */}
        <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
          {filteredRecords.length === 0 ? (
            <div className="text-center py-8 text-[#666666] text-sm">
              No registered property records found.
            </div>
          ) : (
            filteredRecords.map((record) => (
              <div
                key={record.id}
                onClick={() => {
                  setSelectedRecord(record);
                  setVerificationSuccess(false);
                }}
                className={`cursor-pointer p-3.5 rounded-xl border text-left transition-all duration-200 ${
                  selectedRecord?.id === record.id
                    ? 'bg-[#1C1C1E] border-[#C5A059] shadow-xs'
                    : 'bg-[#141415] border-[#2A2A2A]/80 hover:border-[#888888]/40'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-sm text-[#F1F1F1]">
                      Khasra {record.khasraNo}
                    </h4>
                    <p className="text-xs text-[#888888] font-mono mt-0.5">
                      {record.id}
                    </p>
                  </div>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md ${
                    record.status === 'VERIFIED' ? 'bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/25' :
                    record.status === 'DISPUTED' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/25' : 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
                  }`}>
                    {record.status}
                  </span>
                </div>
                <div className="flex justify-between items-end mt-3 text-xs text-[#888888]">
                  <span>Owner: <strong className="text-[#E5E5E5] font-sans">{record.ownerName}</strong></span>
                  <span className="font-mono">{record.district}, {record.state.split(' ')[0]}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Property Details Display Panel */}
      <div className="lg:col-span-7 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 shadow-sm space-y-6">
        {selectedRecord ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#2A2A2A]">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#666666] uppercase tracking-widest">
                  DEED METADATA PROOFS
                </span>
                <h3 className="text-xl font-serif font-bold text-[#F1F1F1] mt-0.5">
                  Plot Khasra {selectedRecord.khasraNo}
                </h3>
              </div>
              <div>{getStatusBadge(selectedRecord.status)}</div>
            </div>

            {/* Core details grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#1C1C1E] p-3.5 rounded-xl border border-[#2A2A2A] flex items-start gap-3">
                <div className="p-2 bg-[#141415] rounded-lg border border-[#2A2A2A] text-[#888888]">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-[#666666]">Registered Owner</span>
                  <span className="text-sm font-semibold text-[#E5E5E5]">{selectedRecord.ownerName}</span>
                </div>
              </div>

              <div className="bg-[#1C1C1E] p-3.5 rounded-xl border border-[#2A2A2A] flex items-start gap-3">
                <div className="p-2 bg-[#141415] rounded-lg border border-[#2A2A2A] text-[#888888]">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-[#666666]">Location Details</span>
                  <span className="text-sm font-semibold text-[#E5E5E5] truncate block max-w-[150px]">
                    {selectedRecord.village}, {selectedRecord.district}
                  </span>
                </div>
              </div>

              <div className="bg-[#1C1C1E] p-3.5 rounded-xl border border-[#2A2A2A] flex items-start gap-3">
                <div className="p-2 bg-[#141415] rounded-lg border border-[#2A2A2A] text-[#888888]">
                  <Hash className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-[#666666]">Holding Khata / Area</span>
                  <span className="text-sm font-semibold text-[#E5E5E5] font-mono">
                    Khata {selectedRecord.khataNo} | {selectedRecord.areaSqMtr} m²
                  </span>
                </div>
              </div>

              <div className="bg-[#1C1C1E] p-3.5 rounded-xl border border-[#2A2A2A] flex items-start gap-3">
                <div className="p-2 bg-[#141415] rounded-lg border border-[#2A2A2A] text-[#888888]">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-[#666666]">Consensus Date</span>
                  <span className="text-sm font-semibold text-[#E5E5E5] font-mono">{selectedRecord.lastUpdated}</span>
                </div>
              </div>
            </div>

            {/* Cryptographic Ledger Block */}
            <div className="bg-[#0A0A0B] text-[#E5E5E5] p-4.5 rounded-xl space-y-3 font-mono text-xs border border-[#2A2A2A]">
              <div className="flex justify-between items-center text-[#888888] border-b border-[#2A2A2A] pb-2 mb-1">
                <span className="flex items-center gap-1.5 font-bold uppercase text-[10px] tracking-wider text-[#C5A059]">
                  <span className="w-1.5 h-1.5 bg-[#C5A059] rounded-full animate-ping"></span>
                  Immutable Blockchain Record
                </span>
                <span className="text-[10px] text-[#666666]">VERIFIABLE PROOF</span>
              </div>
              <div className="space-y-2">
                <div>
                  <span className="text-[#666666] block text-[10px]">BLOCKCHAIN LEDGER HASH (SHA-256)</span>
                  <span className="text-[#C5A059] select-all font-semibold break-all text-left block mt-0.5">
                    {selectedRecord.blockchainHash}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <span className="text-[#666666] block text-[10px]">OWNER AADHAAR HASH</span>
                    <span className="text-[#888888] font-semibold block mt-0.5">{selectedRecord.ownerAadhaarHash}</span>
                  </div>
                  <div>
                    <span className="text-[#666666] block text-[10px]">STATUS CONSENSUS</span>
                    <span className="text-[#888888] font-semibold block mt-0.5">Active Proof</span>
                  </div>
                </div>
              </div>
            </div>

            {/* If there is a dispute */}
            {selectedRecord.status === 'DISPUTED' && selectedRecord.disputeDetails && (
              <div className="bg-rose-950/10 border border-rose-500/20 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
                  <AlertTriangle className="w-4.5 h-4.5 text-rose-500" />
                  Active Land Dispute Court File Detected
                </div>
                <p className="text-xs text-rose-200/80 leading-relaxed">
                  {selectedRecord.disputeDetails.description}
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-rose-400/90 pt-1 font-mono">
                  <div>
                    <strong className="text-rose-300">Case No:</strong> {selectedRecord.disputeDetails.caseNo}
                  </div>
                  <div>
                    <strong className="text-rose-300">Tribunal:</strong> {selectedRecord.disputeDetails.forum}
                  </div>
                </div>
              </div>
            )}

            {/* Verification Button */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={handleVerifyProof}
                disabled={isVerifying}
                className={`w-full sm:w-auto px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                  verificationSuccess
                    ? 'bg-[#10B981] text-black hover:bg-[#10B981]/90 shadow-sm'
                    : 'bg-[#C5A059] text-black hover:bg-[#C5A059]/90 shadow-sm'
                }`}
              >
                {isVerifying ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-black" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Verifying Cryptographic Title Proof...
                  </>
                ) : verificationSuccess ? (
                  <>
                    <Check className="w-4 h-4 text-black stroke-[3]" />
                    Block Validated & Approved
                  </>
                ) : (
                  <>
                    Check Ledger Integrity
                  </>
                )}
              </button>

              {verificationSuccess && (
                <p className="text-xs text-[#10B981] font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Deed matches state central ledger (UP-BLOCK-4410). Consensus 100% sound.
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-24 text-[#666666]">
            Select a property from the registry search sidebar to verify credentials.
          </div>
        )}
      </div>
    </div>
  );
}
