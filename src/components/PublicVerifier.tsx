import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, FileCheck, Landmark, Calendar, Hash, ArrowLeft, Search } from 'lucide-react';
import { LandRecord, LedgerBlock } from '../types';
import { formatINR, maskAadhaar } from '../utils';

interface PublicVerifierProps {
  landRecords: LandRecord[];
  ledgerBlocks: LedgerBlock[];
  onBackToPortal?: () => void;
  initialPropertyId?: string;
  initialHash?: string;
}

export default function PublicVerifier({
  landRecords,
  ledgerBlocks,
  onBackToPortal,
  initialPropertyId = "",
  initialHash = ""
}: PublicVerifierProps) {
  const [propertyId, setPropertyId] = useState(initialPropertyId);
  const [qrHash, setQrHash] = useState(initialHash);
  const [selectedProperty, setSelectedProperty] = useState<LandRecord | null>(null);
  const [latestBlock, setLatestBlock] = useState<LedgerBlock | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Look up when initial values are supplied (e.g., from scanning a card)
  useEffect(() => {
    if (initialPropertyId) {
      handleLookup(initialPropertyId, initialHash);
    }
  }, [initialPropertyId, initialHash, landRecords, ledgerBlocks]);

  const handleLookup = (searchId: string, searchHash?: string) => {
    const idToSearch = searchId.trim().toUpperCase();
    const prop = landRecords.find(p => p.id === idToSearch);
    
    // Find the latest block for this property
    const blocksForProp = ledgerBlocks.filter(b => b.propertyId === idToSearch);
    const latest = blocksForProp.length > 0 
      ? blocksForProp.sort((a, b) => b.index - a.index)[0] 
      : null;

    setSelectedProperty(prop || null);
    setLatestBlock(latest);
    setHasSearched(true);

    if (searchHash) {
      setQrHash(searchHash);
    } else if (prop) {
      setQrHash(prop.blockchainHash);
    }
  };

  // Check if hash matches
  const isHashValid = selectedProperty && qrHash === selectedProperty.blockchainHash;

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-left">
      {/* Back to main portal button */}
      {onBackToPortal && (
        <button
          onClick={onBackToPortal}
          className="inline-flex items-center gap-1.5 text-xs text-[#C5A059] font-medium bg-[#141415] border border-[#2A2A2A] px-3.5 py-1.5 rounded-lg hover:border-[#C5A059] transition-all cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to DharaSetu Registry Node
        </button>
      )}

      {/* Hero Header */}
      <div className="bg-[#141415] border border-[#2A2A2A] p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-[#C5A059]/5 rounded-full blur-2xl pointer-events-none"></div>
        <div className="space-y-2">
          <span className="text-[10px] font-mono text-[#C5A059] border border-[#C5A059]/30 bg-[#C5A059]/10 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
            Public Decentralized Verification Hub
          </span>
          <h2 className="text-2xl font-serif font-extrabold text-[#F1F1F1] tracking-tight">
            Cryptographic Land Verification Portal
          </h2>
          <p className="text-xs text-[#888888] leading-relaxed max-w-2xl">
            No login required. Check the authenticity of any printed DharaSetu Property Card by matching the secure QR Hash chain against the live state-consensus blockchain ledger.
          </p>
        </div>
      </div>

      {/* Lookup Bar */}
      <div className="bg-[#141415] border border-[#2A2A2A] p-5 rounded-2xl space-y-4">
        <h4 className="text-xs font-bold uppercase text-[#666666] tracking-wider font-mono">
          Enter Card Verification Credentials
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label className="block text-[10px] font-medium text-[#888888] mb-1">DharaSetu Unique Property ID</label>
            <input
              type="text"
              placeholder="e.g., DS-UP-10021"
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              className="w-full text-xs font-mono bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-[#E5E5E5] focus:outline-none focus:ring-1 focus:ring-[#C5A059] focus:border-[#C5A059]"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block text-[10px] font-medium text-[#888888] mb-1">Card QR HASH (64-char Hex)</label>
            <input
              type="text"
              placeholder="e.g., 0xe567b4c8d9..."
              value={qrHash}
              onChange={(e) => setQrHash(e.target.value)}
              className="w-full text-xs font-mono bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-[#E5E5E5] focus:outline-none focus:ring-1 focus:ring-[#C5A059] focus:border-[#C5A059]"
            />
          </div>
          <div className="md:col-span-2 flex items-end">
            <button
              onClick={() => handleLookup(propertyId, qrHash)}
              className="w-full py-2.5 bg-[#C5A059] hover:bg-[#C5A059]/90 text-black font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 stroke-[2.5]" />
              Verify
            </button>
          </div>
        </div>
      </div>

      {/* Result Display */}
      {hasSearched && (
        <div className="space-y-6">
          {!selectedProperty ? (
            <div className="bg-[#141415] border border-rose-500/20 p-8 rounded-2xl text-center space-y-3">
              <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto animate-bounce" />
              <h3 className="text-lg font-serif font-bold text-[#F1F1F1]">Unique ID Not Registered</h3>
              <p className="text-xs text-[#888888] max-w-md mx-auto">
                No active property match was located for ID <span className="font-mono text-rose-400 font-semibold">"{propertyId}"</span> inside the DharaSetu State-Consensus Ledger database.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Main status panel */}
              <div className="md:col-span-2 space-y-6">
                {/* Visual Status card */}
                <div className={`p-6 rounded-2xl border text-center space-y-4 ${
                  isHashValid 
                    ? 'bg-emerald-950/10 border-emerald-500/20' 
                    : 'bg-rose-950/10 border-rose-500/20'
                }`}>
                  {isHashValid ? (
                    <>
                      <div className="p-3 bg-emerald-500/10 rounded-full w-14 h-14 flex items-center justify-center mx-auto border border-emerald-500/20 text-emerald-400">
                        <ShieldCheck className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-xl font-serif font-extrabold text-emerald-400">✅ LEDGER VERIFIED</h3>
                        <p className="text-xs text-slate-300">
                          Deed integrity is 100% authenticated. The property details match the state ledger block.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="p-3 bg-rose-500/10 rounded-full w-14 h-14 flex items-center justify-center mx-auto border border-rose-500/20 text-rose-400">
                        <ShieldAlert className="w-8 h-8 animate-pulse" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-xl font-serif font-extrabold text-rose-400">⚠️ INTEGRITY ERROR: HASH MISMATCH</h3>
                        <p className="text-xs text-rose-200/80">
                          The QR Code Hash does not match the current decentralized state database hash. Tampering, dual-sale edit, or a non-consensus mutation is detected.
                        </p>
                      </div>
                    </>
                  )}

                  {/* Hash breakdown comparisons */}
                  <div className="bg-[#0A0A0B] p-4 rounded-xl border border-[#2A2A2A] text-left space-y-3 font-mono text-xs">
                    <div>
                      <span className="text-[#666666] text-[10px] block font-semibold uppercase tracking-wider">Card/Input QR Hash:</span>
                      <span className={`break-all font-semibold select-all block mt-0.5 ${
                        isHashValid ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {qrHash || 'N/A'}
                      </span>
                    </div>
                    <div className="border-t border-[#2A2A2A] pt-2">
                      <span className="text-[#666666] text-[10px] block font-semibold uppercase tracking-wider">Live Blockchain Ledger Hash:</span>
                      <span className="break-all font-semibold select-all text-[#C5A059] block mt-0.5">
                        {selectedProperty.blockchainHash}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Property Detail Metadata */}
                <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl p-6 space-y-5">
                  <h4 className="text-sm font-serif font-bold text-[#F1F1F1] flex items-center gap-1.5 border-b border-[#2A2A2A] pb-3">
                    <FileCheck className="w-4 h-4 text-[#C5A059]" />
                    Authenticated Land Deed Specifics
                  </h4>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-[#888888] block">UNIQUE PLOT ID</span>
                      <span className="text-sm font-bold text-white font-mono">{selectedProperty.id}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-[#888888] block">KHASRA / SURVEY NO</span>
                      <span className="text-sm font-bold text-white font-mono">Plot {selectedProperty.khasraNo}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-[#888888] block">KHATA / HOLDING NO</span>
                      <span className="text-sm font-bold text-white font-mono">Khata {selectedProperty.khataNo}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-[#888888] block">SURVEY AREA</span>
                      <span className="text-sm font-bold text-white">{selectedProperty.areaSqMtr.toLocaleString()} m²</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-[#888888] block">REGISTERED OWNER</span>
                      <span className="text-sm font-bold text-[#C5A059]">{selectedProperty.ownerName}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-[#888888] block">OWNER AADHAAR HASH</span>
                      <span className="text-xs font-mono text-slate-300 break-all">{selectedProperty.ownerAadhaarHash}</span>
                    </div>
                    <div className="col-span-2 space-y-1 border-t border-[#2A2A2A]/50 pt-3">
                      <span className="text-[10px] font-mono text-[#888888] block">GEOGRAPHIC JURISDICTION</span>
                      <span className="text-sm text-slate-200">
                        Village {selectedProperty.village}, Block Namkum, {selectedProperty.district}, {selectedProperty.state}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar with Latest Ledger Transaction */}
              <div className="space-y-6">
                <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 space-y-4">
                  <h4 className="text-xs font-bold uppercase text-[#666666] tracking-wider font-mono">
                    Ledger Log History
                  </h4>

                  {latestBlock ? (
                    <div className="space-y-4">
                      <div className="p-3 bg-[#1C1C1E] rounded-xl border border-[#2A2A2A] text-xs space-y-3">
                        <div className="flex justify-between items-center text-[10px] font-mono text-[#888888]">
                          <span>BLOCK #{latestBlock.index}</span>
                          <span className="bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">SEEDED</span>
                        </div>
                        <div className="space-y-1 font-mono text-[11px]">
                          <div>
                            <span className="text-[#666666] block">TX_ID:</span>
                            <span className="text-white block font-semibold">{latestBlock.transactionId}</span>
                          </div>
                          <div>
                            <span className="text-[#666666] block">BUYER:</span>
                            <span className="text-white block truncate">{latestBlock.buyerName}</span>
                          </div>
                          <div>
                            <span className="text-[#666666] block">MUTAL_PRICE:</span>
                            <span className="text-[#C5A059] block font-bold">{formatINR(latestBlock.salePrice)}</span>
                          </div>
                          <div>
                            <span className="text-[#666666] block">CONSENSUS_DATE:</span>
                            <span className="text-slate-300 block">{latestBlock.timestamp}</span>
                          </div>
                        </div>
                      </div>

                      {/* State stats */}
                      <div className="p-4 rounded-xl border border-[#2A2A2A] bg-emerald-500/5 flex items-center gap-3">
                        <Landmark className="w-5 h-5 text-emerald-400 shrink-0 animate-pulse" />
                        <div>
                          <h5 className="text-[11px] font-bold text-emerald-400">STATE TREASURY ROUTING</h5>
                          <p className="text-[10px] text-slate-400 leading-relaxed">
                            Stamp Duty of <strong className="text-[#C5A059]">₹{latestBlock.stampDuty.toLocaleString()}</strong> was verified paid & cleared into {selectedProperty.state} Treasury.
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-[#888888]">
                      This is a settlement genesis deed block. No prior sales transactions recorded on consensus network.
                    </p>
                  )}
                </div>

                {/* Safe Advice Box */}
                <div className="bg-[#1C1C1E] border border-[#2A2A2A] rounded-2xl p-5 text-xs space-y-2 text-[#888888]">
                  <h5 className="font-semibold text-white">How to Verify:</h5>
                  <p className="leading-relaxed">
                    Printed DharaSetu cards display a secure QR code on their front. Scanners are redirected to this secure public portal to verify that paper deeds correspond to the immutable digital ledger, eliminating double registries.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
