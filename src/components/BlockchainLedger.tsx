import React, { useState } from 'react';
import { 
  Layers, 
  ShieldCheck, 
  ShieldAlert, 
  RefreshCw, 
  AlertTriangle, 
  Edit3, 
  CornerDownRight, 
  ArrowRight,
  Database,
  History,
  FileText,
  Printer
} from 'lucide-react';
import { LedgerBlock, LandRecord, TransferRequest } from '../types';
import { formatINR } from '../utils';
import PrintableChainCertificate from './PrintableChainCertificate';

interface BlockchainLedgerProps {
  ledgerBlocks: LedgerBlock[];
  landRecords: LandRecord[];
  transferRequests: TransferRequest[];
  onTamperBlock: (blockIndex: number, field: 'buyerName' | 'salePrice', newValue: any) => void;
  onResetDatabase: () => void;
  checkChainIntegrity: () => {
    index: number;
    isValid: boolean;
    expectedHash: string;
    currentHash: string;
    hashChainBroken: boolean;
  }[];
  role: string;
}

export default function BlockchainLedger({
  ledgerBlocks,
  landRecords,
  transferRequests,
  onTamperBlock,
  onResetDatabase,
  checkChainIntegrity,
  role
}: BlockchainLedgerProps) {
  const [selectedBlockIndex, setSelectedBlockIndex] = useState<number | null>(null);
  const [tamperedName, setTamperedName] = useState("");
  const [tamperedPrice, setTamperedPrice] = useState<number>(0);
  const [successMsg, setSuccessMsg] = useState("");
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('');
  const [isCertOpen, setIsCertOpen] = useState<boolean>(false);

  const integrityReports = checkChainIntegrity();
  const isChainFullySound = integrityReports.every(r => r.isValid);

  const handleTamper = (index: number) => {
    const block = ledgerBlocks.find(b => b.index === index);
    if (!block) return;

    if (tamperedName.trim()) {
      onTamperBlock(index, 'buyerName', tamperedName);
    }
    if (tamperedPrice > 0) {
      onTamperBlock(index, 'salePrice', tamperedPrice);
    }

    setSuccessMsg(`Block #${index} successfully tampered in-memory! Observe the cryptographic chain break below.`);
    setTimeout(() => setSuccessMsg(""), 5000);
    setTamperedName("");
    setTamperedPrice(0);
    setSelectedBlockIndex(null);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Intro Banner */}
      <div className="bg-[#141415] border border-[#2A2A2A] p-6 rounded-2xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-[#C5A059]" />
            <h3 className="text-xl font-serif font-bold text-[#F1F1F1]">
              Blockchain-style Immutable Audit Trail
            </h3>
          </div>
          <p className="text-xs text-[#888888] leading-relaxed">
            Every land title transaction is structured as a cryptographic block. Each block depends on the exact hash of the previous transaction. Editing a past record destroys the subsequent hash link, instantly triggering tamper alarms.
          </p>
        </div>

        {/* Global Network Integrity Badge */}
        <div className={`shrink-0 border p-4.5 rounded-xl text-center space-y-1 ${
          isChainFullySound 
            ? 'bg-emerald-950/10 border-emerald-500/20 text-emerald-400' 
            : 'bg-rose-950/10 border-rose-500/20 text-rose-400'
        }`}>
          <div className="flex items-center justify-center gap-1.5 font-bold font-mono text-xs">
            {isChainFullySound ? (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
                NETWORK INTEGRITY: SECURE
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4 text-rose-400 animate-bounce" />
                LEDGER BREACH: TAMPERED
              </>
            )}
          </div>
          <p className="text-[10px] text-[#888888]">
            {isChainFullySound 
              ? "All transaction hash chains linked." 
              : "Discrepancy detected in chain link!"}
          </p>
        </div>
      </div>

      {/* Property Ledger Chain Certificate Panel */}
      <div className="bg-[#141415] border border-[#2A2A2A] p-5 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2A2A2A]/50 pb-3">
          <div>
            <h4 className="text-sm font-serif font-bold text-[#F1F1F1] flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#C5A059]" />
              Official Title Custody & Chain Auditor
            </h4>
            <p className="text-[11px] text-[#888888]">
              Select any registered cadastral holding to verify its cryptographic mutation block history and print an official ledger chain certificate.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1">
            <label className="block text-[10px] text-[#888888] mb-1 font-semibold uppercase tracking-wider font-mono">Select Property Registry Parcel</label>
            <select
              value={selectedPropertyId || ''}
              onChange={(e) => setSelectedPropertyId(e.target.value)}
              className="w-full text-xs font-semibold bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-white focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
            >
              <option value="">-- Choose a Cadastral Land Holding Plot --</option>
              {landRecords.map(record => (
                <option key={record.id} value={record.id}>
                  {record.id} - Plot {record.khasraNo} ({record.ownerName}) - {record.village}, {record.district}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              disabled={!selectedPropertyId}
              onClick={() => setIsCertOpen(true)}
              className={`w-full py-2.5 px-5 font-bold text-xs uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                selectedPropertyId 
                  ? 'bg-[#C5A059] text-black hover:bg-[#C5A059]/90 shadow-lg font-extrabold' 
                  : 'bg-[#1C1C1E] text-slate-500 border border-[#2A2A2A] cursor-not-allowed'
              }`}
            >
              <Printer className="w-4 h-4 stroke-[2.5]" />
              Download Audit PDF
            </button>
          </div>
        </div>
      </div>

      {/* Admin Tampering Controls */}
      {role === 'ADMIN' && (
        <div className="bg-[#141415] border border-amber-500/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3">
            <div>
              <h4 className="text-sm font-serif font-bold text-[#F1F1F1] flex items-center gap-1.5">
                <Edit3 className="w-4 h-4 text-amber-500" />
                Ledger Tampering Sandbox (Admin Only Demo)
              </h4>
              <p className="text-[11px] text-[#888888]">
                Select a past ledger entry, modify its values, and witness how cryptographic backtracks work.
              </p>
            </div>
            <button
              onClick={onResetDatabase}
              className="text-xs text-rose-400 hover:text-rose-300 font-mono font-bold bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              Force Re-Mine / Reset Ledger
            </button>
          </div>

          {successMsg && (
            <div className="p-3 bg-amber-500/10 text-amber-400 text-xs font-semibold rounded-lg border border-amber-500/20">
              {successMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {ledgerBlocks.map((block, idx) => {
              const isBlockTampered = !integrityReports[idx]?.isValid;
              return (
                <button
                  key={block.index}
                  onClick={() => {
                    setSelectedBlockIndex(block.index);
                    setTamperedName(block.buyerName);
                    setTamperedPrice(block.salePrice);
                  }}
                  className={`p-4 rounded-xl text-left border transition-all ${
                    selectedBlockIndex === block.index 
                      ? 'bg-[#1C1C1E] border-[#C5A059]' 
                      : isBlockTampered
                        ? 'bg-rose-950/5 border-rose-500/20 hover:border-rose-500/40'
                        : 'bg-[#141415] border-[#2A2A2A] hover:border-[#888888]/30'
                  }`}
                >
                  <div className="flex justify-between items-center text-[10px] font-mono text-[#888888] mb-1">
                    <span>BLOCK #{block.index}</span>
                    <span className={isBlockTampered ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                      {isBlockTampered ? 'TAMPERED' : 'VALID'}
                    </span>
                  </div>
                  <h5 className="font-serif font-bold text-white text-xs truncate">
                    Plot Khasra {block.khasraNo}
                  </h5>
                  <div className="text-[10px] text-[#888888] font-mono mt-1 space-y-0.5">
                    <div>Owner: <span className="text-slate-300">{block.buyerName}</span></div>
                    <div>Price: <span className="text-slate-300">₹{block.salePrice.toLocaleString()}</span></div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedBlockIndex !== null && (
            <div className="bg-[#1C1C1E] p-4.5 rounded-xl border border-[#2A2A2A] space-y-4 max-w-xl animate-fade-in">
              <h5 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                Editing Block #{selectedBlockIndex} Data Fields
              </h5>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[10px] text-[#888888] mb-1 font-semibold">Buyer Name (Current Owner)</label>
                  <input
                    type="text"
                    value={tamperedName}
                    onChange={(e) => setTamperedName(e.target.value)}
                    className="w-full text-xs font-semibold bg-[#141415] border border-[#2A2A2A] rounded px-2.5 py-1.5 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[#888888] mb-1 font-semibold">Mutual Transaction Price (INR)</label>
                  <input
                    type="number"
                    value={tamperedPrice}
                    onChange={(e) => setTamperedPrice(Number(e.target.value))}
                    className="w-full text-xs font-semibold bg-[#141415] border border-[#2A2A2A] rounded px-2.5 py-1.5 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 text-xs font-bold uppercase tracking-wider">
                <button
                  onClick={() => setSelectedBlockIndex(null)}
                  className="px-3.5 py-1.5 bg-[#141415] border border-[#2A2A2A] text-[#888888] rounded hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleTamper(selectedBlockIndex)}
                  className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Apply Tampering Attack
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Hash Chain Walkthrough visualization */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold uppercase text-[#666666] tracking-wider font-mono">
          Cryptographic Ledger Flow (SHA-256 Chain verification)
        </h4>

        <div className="space-y-6">
          {ledgerBlocks.map((block, idx) => {
            const report = integrityReports[idx];
            const prevReport = idx > 0 ? integrityReports[idx - 1] : null;

            // Highlight in red if this block is invalid, or if the chain linking was broken before this block
            const isInvalidSelf = !report?.isValid;
            const isChainBrokenBeforeThis = report?.hashChainBroken;

            return (
              <div
                key={block.index}
                className={`border rounded-2xl p-5 md:p-6 transition-all relative ${
                  isChainBrokenBeforeThis 
                    ? 'bg-rose-950/5 border-rose-500/25 shadow-rose-950/10' 
                    : 'bg-[#141415] border-[#2A2A2A]'
                }`}
              >
                {/* Block index badge */}
                <div className="absolute top-5 right-5 flex items-center gap-2">
                  <span className="text-[10px] font-mono text-[#888888] uppercase">
                    Consensus Timestamp: {block.timestamp}
                  </span>
                  <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded ${
                    isChainBrokenBeforeThis 
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                      : 'bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/35'
                  }`}>
                    BLOCK #{block.index}
                  </span>
                </div>

                <div className="space-y-4">
                  {/* Block payload specifics */}
                  <div className="flex items-start gap-3.5">
                    <div className={`p-2 rounded-xl shrink-0 border ${
                      isChainBrokenBeforeThis 
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' 
                        : 'bg-[#C5A059]/10 text-[#C5A059] border-[#C5A059]/20'
                    }`}>
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-serif font-bold text-[#F1F1F1]">
                        Transaction Deed payload details
                      </h4>
                      <p className="text-[11px] text-[#888888] font-mono mt-0.5">
                        BLOCK_ID: {block.transactionId} | FOR_PROPERTY_ID: {block.propertyId}
                      </p>
                    </div>
                  </div>

                  {/* Core payload grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs pt-2 border-t border-[#2A2A2A]/50">
                    <div>
                      <span className="text-[#666666] block font-mono text-[9px]">SELLER NAME</span>
                      <span className="font-semibold text-slate-200">{block.sellerName}</span>
                    </div>
                    <div>
                      <span className="text-[#666666] block font-mono text-[9px]">BUYER NAME (NEW OWNER)</span>
                      <span className="font-semibold text-white">{block.buyerName}</span>
                    </div>
                    <div>
                      <span className="text-[#666666] block font-mono text-[9px]">MUTUAL SALE PRICE</span>
                      <span className="font-semibold text-[#C5A059]">{formatINR(block.salePrice)}</span>
                    </div>
                    <div>
                      <span className="text-[#666666] block font-mono text-[9px]">STAMP DUTY ROUTED</span>
                      <span className="font-semibold text-[#10B981]">₹{block.stampDuty.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Remarks */}
                  <p className="text-[11px] text-slate-400 italic bg-[#0F0F10] p-3 rounded-xl border border-[#2A2A2A]">
                    &ldquo;{block.remarks}&rdquo;
                  </p>

                  {/* Cryptographic Hash Chain block link */}
                  <div className="space-y-2 pt-3 border-t border-[#2A2A2A]/50 text-xs font-mono">
                    
                    {/* Previous Block Hash */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-1">
                      <span className="text-[#666666] text-[10px] font-semibold uppercase flex items-center gap-1">
                        <CornerDownRight className="w-3 h-3 text-[#666666]" />
                        PREVIOUS HASH (LINKED BLOCK-{block.index - 1 || '0'})
                      </span>
                      <span className={`break-all text-[11px] select-all ${
                        idx > 0 && prevReport && !prevReport.isValid 
                          ? 'text-rose-400 font-bold underline decoration-wavy' 
                          : 'text-[#888888]'
                      }`}>
                        {block.previousHash}
                      </span>
                    </div>

                    {/* Block Hash Verification */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-1 pt-1.5 border-t border-[#2A2A2A]/20">
                      <span className="text-[#666666] text-[10px] font-semibold uppercase flex items-center gap-1.5">
                        <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]" />
                        COMPUTED SHA-256 BLOCK HASH
                      </span>
                      <div className="flex items-center gap-2">
                        <span className={`break-all text-[11px] font-bold select-all ${
                          isChainBrokenBeforeThis 
                            ? 'text-rose-400 underline decoration-wavy' 
                            : 'text-[#C5A059]'
                        }`}>
                          {block.hash}
                        </span>
                        
                        {/* Status Check circular indicator */}
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          isChainBrokenBeforeThis 
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/25' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                        }`}>
                          {isChainBrokenBeforeThis ? 'ALARM: BROKEN' : 'VERIFIED'}
                        </span>
                      </div>
                    </div>

                    {/* Display exact location of chain error for transparency */}
                    {isChainBrokenBeforeThis && (
                      <div className="mt-2.5 p-3 bg-rose-950/15 border border-rose-500/20 rounded-xl text-xs flex items-start gap-2 text-rose-400 font-sans leading-relaxed">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                        <div>
                          <strong>TAMPER WARNING:</strong> The hash chain links has broken starting at 
                          {isInvalidSelf ? ` Block #${block.index}` : ` preceding Block #${block.index - 1}`}. 
                          Due to consensus protocol rules, all subsequent mutations for this land holding are strictly locked.
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Printable Chain Certificate Modal */}
      <PrintableChainCertificate
        isOpen={isCertOpen}
        onClose={() => setIsCertOpen(false)}
        selectedProperty={landRecords.find(r => r.id === selectedPropertyId) || null}
        ledgerBlocks={ledgerBlocks}
        transferRequests={transferRequests}
      />
    </div>
  );
}
