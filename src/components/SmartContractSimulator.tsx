import React, { useState } from 'react';
import { LandRecord, LedgerBlock } from '../types';
import { Play, Check, AlertCircle, RefreshCw, Send, ArrowRight, ShieldCheck, Wallet, Landmark } from 'lucide-react';
import { formatINR } from '../utils';

interface SmartContractSimulatorProps {
  landRecords: LandRecord[];
  ledgerBlocks: LedgerBlock[];
  onSubmitTransfer: (
    propertyId: string,
    buyerName: string,
    buyerAadhaar: string,
    salePrice: number,
    stampDuty: number,
    documentFile: { name: string; sizeKb: number }
  ) => { success: boolean; error?: string; request?: any };
  onVerifyDocument: (requestId: string, verified: boolean) => void;
  onVerifyEsignOtp: (requestId: string, code: string) => { success: boolean; error?: string };
  onApproveMutation: (requestId: string, remarks?: string) => { success: boolean; error?: string };
}

export default function SmartContractSimulator({
  landRecords,
  ledgerBlocks,
  onSubmitTransfer,
  onVerifyDocument,
  onVerifyEsignOtp,
  onApproveMutation
}: SmartContractSimulatorProps) {
  const [selectedPropertyId, setSelectedPropertyId] = useState(landRecords[0]?.id || "");
  const [buyerName, setBuyerName] = useState('Arjun Singh Chauhan');
  const [buyerAadhaar, setBuyerAadhaar] = useState('778899001122');
  const [salePrice, setSalePrice] = useState(1800000); // 18 Lakhs default
  
  // Simulation phases
  const [step, setStep] = useState<'IDLE' | 'CHECKING_DISPUTES' | 'BIOMETRIC_AUTH' | 'ESCROW_FUNDS' | 'STAMP_DUTY' | 'MINING_BLOCK' | 'SUCCESS'>('IDLE');
  const [statusLogs, setStatusLogs] = useState<string[]>([]);
  const [newBlockHash, setNewBlockHash] = useState("");

  const selectedProperty = landRecords.find(p => p.id === selectedPropertyId);

  const getStampDutyRate = (state: string) => {
    switch (state) {
      case "Uttar Pradesh": return 0.07;
      case "Bihar": return 0.08;
      case "Jharkhand": return 0.06;
      case "Madhya Pradesh": return 0.06;
      case "Rajasthan": return 0.07;
      default: return 0.06;
    }
  };

  const stampDutyRate = selectedProperty ? getStampDutyRate(selectedProperty.state) : 0.06;
  const stampDutyAmount = salePrice * stampDutyRate;

  const logMsg = (msg: string) => {
    setStatusLogs(prev => [...prev, `${new Date().toLocaleTimeString()} - ${msg}`]);
  };

  const runSimulation = () => {
    if (!selectedProperty) return;
    if (!buyerName.trim() || buyerAadhaar.length !== 12) {
      alert("Please enter valid buyer details (12-digit Aadhaar) for simulation.");
      return;
    }

    if (selectedProperty.status === 'DISPUTED') {
      setStep('CHECKING_DISPUTES');
      setStatusLogs([]);
      logMsg(`Initializing smart contract validation for ${selectedProperty.id}...`);
      setTimeout(() => {
        logMsg(`🔴 CRITICAL THREAT DETECTED: active civil stay order injunction logged.`);
        logMsg(`MUTATION TERMINATED: Smart Contract rules forbid transfers on properties with DISPUTED status.`);
        setStep('IDLE');
      }, 1200);
      return;
    }

    // Reset simulator logs
    setStatusLogs([]);
    setStep('CHECKING_DISPUTES');
    logMsg(`Initializing Smart Mutation Contract workflow for Plot Khasra ${selectedProperty.khasraNo}...`);
    logMsg(`Seller: ${selectedProperty.ownerName} -> Buyer: ${buyerName}`);
    
    // Step 1: Check Court disputes
    setTimeout(() => {
      logMsg(`Phase 1: Fetching Circle Magistrate dispute indexes...`);
      logMsg(`SUCCESS: Clean title check. No pending stays or litigation locks detected.`);
      setStep('BIOMETRIC_AUTH');
      
      // Step 2: Biometric signature consensus
      setTimeout(() => {
        logMsg(`Phase 2: Handshaking with secure UIDAI eSign protocol...`);
        logMsg(`Authenticated Seller Aadhaar hash: ${selectedProperty.ownerAadhaarHash}`);
        logMsg(`SUCCESS: Digital multi-party signature secured. Symmetric key hash created.`);
        setStep('ESCROW_FUNDS');

        // Step 3: Escrow / Funds Check
        setTimeout(() => {
          logMsg(`Phase 3: Scanning digital escrow vault nodes...`);
          logMsg(`ESCROW CONFIRMED: ₹${salePrice.toLocaleString('en-IN')} held in decentralized smart vault.`);
          setStep('STAMP_DUTY');

          // Step 4: Automate Stamp Duty Routing
          setTimeout(() => {
            logMsg(`Phase 4: Direct state revenue routing triggered...`);
            logMsg(`Transferring stamp duty of ₹${stampDutyAmount.toLocaleString('en-IN')} (${(stampDutyRate*100).toFixed(0)}%) directly to ${selectedProperty.state} Treasury.`);
            logMsg(`SUCCESS: Stamp Token #ST-${Math.floor(1000 + Math.random() * 9000)} issued.`);
            setStep('MINING_BLOCK');

            // Step 5: Mining/Validating block in live state
            setTimeout(() => {
              logMsg(`Phase 5: Broadcasting mutation to validator pool...`);
              logMsg(`Formulating new ledger block index linked to parent block...`);
              
              // Call live state helpers to add and authorize mutations!
              const transferRes = onSubmitTransfer(
                selectedProperty.id,
                buyerName,
                buyerAadhaar,
                salePrice,
                stampDutyAmount,
                { name: "deed_scanned_contract.pdf", sizeKb: 1200 }
              );

              if (transferRes.success && transferRes.request) {
                const reqId = transferRes.request.id;
                // auto sign and verify documents in the simulator pipeline!
                onVerifyDocument(reqId, true);
                onVerifyEsignOtp(reqId, transferRes.request.otpCode || "");
                const approveRes = onApproveMutation(reqId, "Automated smart contract simulation execution completed.");
                
                if (approveRes.success) {
                  const latestBlock = ledgerBlocks[ledgerBlocks.length - 1];
                  const blockHash = latestBlock ? latestBlock.hash : "0x" + Math.random().toString(16).substring(2, 18);
                  setNewBlockHash(blockHash);
                  
                  logMsg(`CONSENSUS SECURED: Validator nodes have signed. Block mined successfully!`);
                  logMsg(`NEW BLOCK HASH: ${blockHash}`);
                  logMsg(`Central registry updated. Property owner is now officially ${buyerName}.`);
                  setStep('SUCCESS');
                } else {
                  logMsg(`🔴 ERROR MINING BLOCK: ${approveRes.error}`);
                  setStep('IDLE');
                }
              } else {
                logMsg(`🔴 ERROR FORMULATING REQUEST: ${transferRes.error}`);
                setStep('IDLE');
              }
            }, 1800);
          }, 1200);
        }, 1200);
      }, 1200);
    }, 1200);
  };

  return (
    <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 shadow-sm space-y-6 text-left">
      <div>
        <h3 className="text-xl font-serif font-semibold text-[#F1F1F1] flex items-center gap-2">
          <Wallet className="w-5 h-5 text-[#C5A059] animate-pulse" />
          Smart Contract Mutation Sandbox
        </h3>
        <p className="text-xs text-[#888888] mt-1">
          Perform a high-fidelity mock mutation (Dakhil-Kharij) simulating automated dispute checks, stamp calculations, and block production.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Setup Parameters Panel */}
        <div className="space-y-4">
          <div className="space-y-3.5 bg-[#1C1C1E] p-4 rounded-xl border border-[#2A2A2A]">
            <h4 className="text-xs font-mono font-bold uppercase text-[#666666] tracking-wider">
              Simulation Parameters
            </h4>

            {/* Select Property */}
            <div>
              <label className="block text-xs font-medium text-[#888888] mb-1">Select Property Plot</label>
              <select
                value={selectedPropertyId}
                onChange={(e) => {
                  setSelectedPropertyId(e.target.value);
                  setStep('IDLE');
                }}
                disabled={step !== 'IDLE' && step !== 'SUCCESS'}
                className="w-full text-xs bg-[#141415] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-[#E5E5E5] focus:outline-none"
              >
                {landRecords.map(p => (
                  <option key={p.id} value={p.id}>
                    Khasra {p.khasraNo} ({p.state} - {p.status})
                  </option>
                ))}
              </select>
            </div>

            {/* Seller Information (Auto-filled) */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="block text-[10px] font-medium text-[#666666]">Owner (Seller)</span>
                <span className="text-xs font-semibold text-[#E5E5E5] block bg-[#141415] px-2.5 py-1.5 rounded border border-[#2A2A2A] truncate">
                  {selectedProperty?.ownerName}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-medium text-[#666666]">Jurisdiction</span>
                <span className="text-xs font-semibold text-[#E5E5E5] block bg-[#141415] px-2.5 py-1.5 rounded border border-[#2A2A2A] truncate">
                  {selectedProperty?.district}, {selectedProperty?.state.split(' ')[0]}
                </span>
              </div>
            </div>

            {/* Buyer Details */}
            <div>
              <label className="block text-xs font-medium text-[#888888] mb-1">Enter Buyer Full Name</label>
              <input
                type="text"
                placeholder="e.g. Ramesh Chandra Agrawal"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                disabled={step !== 'IDLE' && step !== 'SUCCESS'}
                className="w-full text-xs bg-[#141415] border border-[#2A2A2A] rounded-lg px-3 py-2 text-[#E5E5E5] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#888888] mb-1">Buyer Aadhaar Number</label>
                <input
                  type="text"
                  maxLength={12}
                  placeholder="e.g. 12-digit Aadhaar"
                  value={buyerAadhaar}
                  onChange={(e) => setBuyerAadhaar(e.target.value.replace(/\D/g, ''))}
                  disabled={step !== 'IDLE' && step !== 'SUCCESS'}
                  className="w-full text-xs bg-[#141415] border border-[#2A2A2A] rounded-lg px-3 py-2 text-[#E5E5E5] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#888888] mb-1">Mutual Sale Price (INR)</label>
                <input
                  type="number"
                  value={salePrice}
                  onChange={(e) => setSalePrice(Number(e.target.value))}
                  disabled={step !== 'IDLE' && step !== 'SUCCESS'}
                  className="w-full text-xs bg-[#141415] border border-[#2A2A2A] rounded-lg px-3 py-2 text-[#E5E5E5] focus:outline-none animate-none"
                />
              </div>
            </div>

            {/* Automatic Calculations */}
            <div className="bg-[#C5A059]/10 p-3 rounded-lg border border-[#C5A059]/20 text-xs flex justify-between items-center text-[#E5E5E5]">
              <div className="flex items-center gap-1.5 font-medium text-[#C5A059]">
                <Landmark className="w-4 h-4 text-[#C5A059]" />
                State Treasury Stamp Duty ({selectedProperty ? (getStampDutyRate(selectedProperty.state) * 100).toFixed(1) : 0}%)
              </div>
              <span className="font-mono font-bold text-[#C5A059]">
                {formatINR(stampDutyAmount)}
              </span>
            </div>
          </div>

          <button
            onClick={runSimulation}
            disabled={step !== 'IDLE' && step !== 'SUCCESS'}
            className="w-full py-3 bg-[#C5A059] disabled:bg-[#1C1C1E] disabled:text-[#666666] disabled:border disabled:border-[#2A2A2A] hover:bg-[#C5A059]/90 text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <Play className="w-4 h-4 fill-current text-black" />
            Launch Automated Consensus
          </button>
        </div>

        {/* Real-time Blockchain Logs & Outputs */}
        <div className="bg-[#0A0A0B] text-[#C5A059] rounded-xl p-4.5 font-mono text-xs flex flex-col justify-between border border-[#2A2A2A] min-h-[380px]">
          <div>
            <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-2.5 mb-3">
              <span className="text-[10px] text-[#666666] font-bold uppercase tracking-wider">
                Consensus Output Logs
              </span>
              <span className="flex items-center gap-1.5 text-xs text-[#888888] font-medium">
                {step !== 'IDLE' && step !== 'SUCCESS' ? (
                  <>
                    <RefreshCw className="w-3 h-3 text-[#C5A059] animate-spin" />
                    Processing Contract...
                  </>
                ) : (
                  "Ready"
                )}
              </span>
            </div>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {statusLogs.length === 0 ? (
                <div className="text-[#666666] text-center py-16">
                  &lt; Waiting for contract execution trigger &gt;
                </div>
              ) : (
                statusLogs.map((log, i) => (
                  <div key={i} className="leading-relaxed animate-fade-in text-[#E5E5E5]/90">
                    {log}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Success Panel inside Ledger */}
          {step === 'SUCCESS' && newBlockHash && (
            <div className="mt-4 pt-3 border-t border-[#2A2A2A] bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/20">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-[10px] mb-1.5 uppercase">
                <ShieldCheck className="w-4 h-4 text-emerald-400 animate-bounce" />
                BLOCK COMMITTED TO LIVE LEDGER
              </div>
              <div className="grid grid-cols-2 gap-y-1.5 gap-x-4 text-[10px] text-[#888888]">
                <div>
                  <span className="text-[#666666] block text-[9px]">MUTATED PROPERTY ID</span>
                  <span className="font-bold text-white">{selectedPropertyId}</span>
                </div>
                <div>
                  <span className="text-[#666666] block text-[9px]">STAMP ROUTED</span>
                  <span className="font-bold text-emerald-400">₹{stampDutyAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[#666666] block text-[9px]">IMMUTABLE BLOCKHASH (SHA-256)</span>
                  <span className="font-mono text-[#C5A059] select-all font-semibold block truncate">
                    {newBlockHash}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
