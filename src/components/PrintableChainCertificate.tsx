import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { 
  Printer, 
  X, 
  ShieldCheck, 
  ShieldAlert, 
  FileText, 
  Layers, 
  Lock, 
  Hash, 
  User, 
  Calendar, 
  ArrowRight, 
  MapPin, 
  AlertTriangle,
  Award,
  Download
} from 'lucide-react';
import { LandRecord, LedgerBlock, TransferRequest } from '../types';
import { formatINR, maskAadhaar } from '../utils';
import { generateLedgerPDF } from '../utils/pdfGenerator';

interface PrintableChainCertificateProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProperty: LandRecord | null;
  ledgerBlocks: LedgerBlock[];
  transferRequests: TransferRequest[];
}

export default function PrintableChainCertificate({
  isOpen,
  onClose,
  selectedProperty,
  ledgerBlocks,
  transferRequests
}: PrintableChainCertificateProps) {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [currentDateString, setCurrentDateString] = useState<string>('');

  useEffect(() => {
    if (selectedProperty) {
      // Create a secure URL representation for QR scanner
      const verificationUrl = `${window.location.origin}/verify?id=${selectedProperty.id}&hash=${selectedProperty.blockchainHash}`;
      QRCode.toDataURL(verificationUrl, {
        width: 140,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      })
      .then(url => setQrCodeDataUrl(url))
      .catch(err => console.error("Error generating printable QR Code", err));
    }
    
    // Set a consistent date formatted beautifully
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short'
    };
    setCurrentDateString(new Date().toLocaleDateString('en-IN', options));
  }, [selectedProperty]);

  if (!isOpen || !selectedProperty) return null;

  // Filter and sort ledger blocks belonging to this property
  const blocksForProperty = ledgerBlocks
    .filter(b => b.propertyId === selectedProperty.id)
    .sort((a, b) => a.index - b.index);

  // Check if there are active mutation/transfer requests pending
  const pendingRequests = transferRequests.filter(
    req => req.propertyId === selectedProperty.id && 
    req.status !== 'APPROVED' && 
    req.status !== 'REJECTED'
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto no-print">
      {/* Dynamic CSS styles injected to overwrite defaults and force perfect print rendering */}
      <style>{`
        @media print {
          /* Hide everything in the document body */
          body * {
            visibility: hidden;
            background: none !important;
            color: #000000 !important;
          }
          /* Except our special print container */
          #printable-certificate-container, #printable-certificate-container * {
            visibility: visible;
          }
          #printable-certificate-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: auto;
            background: #FFFFFF !important;
            color: #000000 !important;
            padding: 15px !important;
            margin: 0 !important;
            border: none !important;
            box-shadow: none !important;
            font-family: Georgia, Cambria, "Times New Roman", Times, serif;
          }
          .no-print {
            display: none !important;
          }
          /* Print page styling adjustments */
          @page {
            size: A4 portrait;
            margin: 12mm 15mm 12mm 15mm;
          }
          /* Avoid page breaks inside logical certificate parts */
          .print-avoid-break {
            page-break-inside: avoid;
          }
          .print-border {
            border: 3px double #333333 !important;
          }
        }
      `}</style>

      {/* Main Dialog Panel */}
      <div className="bg-[#101011] border border-[#2A2A2A] rounded-2xl w-full max-w-4xl overflow-hidden relative shadow-2xl flex flex-col max-h-[92vh] animate-fade-in">
        
        {/* Dynamic Non-Printable Header bar */}
        <div className="bg-[#141415] border-b border-[#2A2A2A] px-6 py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0 no-print">
          <div className="space-y-1">
            <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#C5A059]" />
              Property Deed Ledger Certificate Generator
            </h3>
            <p className="text-[11px] text-[#888888]">
              Generate a high-fidelity vector PDF or paper document containing the entire cryptographic title custody chain.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => generateLedgerPDF(selectedProperty, ledgerBlocks)}
              className="px-4 py-2 bg-gradient-to-r from-[#C5A059] to-[#9E7C3F] hover:from-[#d1ac64] hover:to-[#aa8848] text-black font-extrabold text-xs uppercase tracking-wider rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-lg font-sans"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              Download Direct PDF
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-[#1C1C1E] hover:bg-[#252528] border border-[#2A2A2A] text-slate-300 hover:text-white font-extrabold text-xs uppercase tracking-wider rounded-lg transition-all flex items-center gap-1.5 cursor-pointer font-sans"
            >
              <Printer className="w-4 h-4 stroke-[2.5]" />
              Print / Save
            </button>
            <button
              onClick={onClose}
              className="p-2 bg-[#1C1C1E] hover:bg-[#2A2A2A] rounded-lg border border-[#2A2A2A] text-slate-400 hover:text-white transition-all cursor-pointer"
              title="Close Preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Informational Alert Box */}
        <div className="bg-amber-500/5 border-b border-amber-500/10 px-6 py-3 text-[11px] text-[#C5A059] flex items-center gap-2.5 no-print shrink-0">
          <AlertTriangle className="w-4 h-4 text-[#C5A059] shrink-0" />
          <span>
            <strong>PRO TIP:</strong> In the browser print dialog, set layout to <strong>Portrait</strong>, enable <strong>Background graphics</strong>, and set margins to <strong>Default</strong> or <strong>None</strong> for the best visual print layout.
          </span>
        </div>

        {/* Scrollable Preview Area */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#080809] flex justify-center">
          
          {/* Certificate Container representing an official document */}
          <div 
            id="printable-certificate-container"
            className="bg-white text-slate-900 px-8 py-10 sm:p-12 w-full max-w-[760px] font-serif text-left border-[6px] border-double border-slate-300 rounded-xl shadow-2xl relative flex flex-col justify-between"
            style={{ minHeight: '1000px', pageBreakInside: 'avoid' }}
          >
            {/* Elegant Double Border Accent for Government Vibe */}
            <div className="absolute inset-2 border border-slate-200 pointer-events-none rounded"></div>

            <div className="space-y-8 relative z-10">
              
              {/* Document Header & State Emblem */}
              <div className="text-center space-y-2 border-b-2 border-slate-800 pb-5">
                <div className="flex justify-center mb-1">
                  <div className="w-14 h-14 rounded-full border-2 border-slate-800 flex items-center justify-center p-1 bg-slate-50">
                    <Award className="w-10 h-10 text-slate-800" />
                  </div>
                </div>
                <h1 className="text-lg sm:text-xl font-bold tracking-wider text-slate-950 font-serif uppercase">
                  National Land Title Ledger Authority
                </h1>
                <p className="text-[10px] font-sans font-bold tracking-widest text-slate-600 uppercase">
                  Ministry of Revenue & Land Reforms, Government of India
                </p>
                <div className="h-0.5 bg-slate-400 w-32 mx-auto my-2"></div>
                <h2 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 uppercase">
                  Blockchain Title Mutation & Chain of Custody Record
                </h2>
                <div className="flex justify-between items-center text-[10px] font-sans text-slate-500 pt-2 px-1">
                  <span>REF ID: <strong className="text-slate-800">DS-CRT-{selectedProperty.id}</strong></span>
                  <span>ISSUED ON: <strong className="text-slate-800">{new Date().toLocaleDateString('en-IN')}</strong></span>
                </div>
              </div>

              {/* SECTION I: Cadastral Plot Metadata */}
              <div className="space-y-3">
                <h3 className="text-xs font-sans font-bold text-slate-800 uppercase tracking-widest border-b border-slate-300 pb-1">
                  I. CADASTRAL LAND PARCEL METADATA
                </h3>
                <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-xs font-sans">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-500 uppercase font-semibold">Unique Property ID (UPI)</span>
                    <span className="block font-bold text-slate-900 font-mono">{selectedProperty.id}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-500 uppercase font-semibold">Khasra (Survey / Plot No)</span>
                    <span className="block font-bold text-slate-900">Plot {selectedProperty.khasraNo}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-500 uppercase font-semibold">Khata (Holding Ledger No)</span>
                    <span className="block font-bold text-slate-900 font-mono">Khata {selectedProperty.khataNo}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-500 uppercase font-semibold">Total Survey Area</span>
                    <span className="block font-bold text-slate-900">{selectedProperty.areaSqMtr.toLocaleString()} Square Meters</span>
                  </div>
                  <div className="col-span-2 space-y-0.5 border-t border-slate-100 pt-2">
                    <span className="text-[9px] text-slate-500 uppercase font-semibold">Jurisdiction & Village Demarcation</span>
                    <span className="block text-slate-800 font-medium">
                      Village {selectedProperty.village}, {selectedProperty.district} District, State of {selectedProperty.state}, India
                    </span>
                  </div>
                </div>
              </div>

              {/* SECTION II: Current Ownership & Mutation Status */}
              <div className="space-y-3">
                <h3 className="text-xs font-sans font-bold text-slate-800 uppercase tracking-widest border-b border-slate-300 pb-1">
                  II. REGISTRY STATUS & DEED HOLDINGS
                </h3>
                <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-xs font-sans bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-500 uppercase font-semibold">Current Registered Owner</span>
                    <span className="block font-bold text-slate-950 text-sm">{selectedProperty.ownerName}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-500 uppercase font-semibold">Registered Owner Aadhaar Hash</span>
                    <span className="block font-bold text-slate-800 font-mono text-[10px] break-all leading-tight">
                      {selectedProperty.ownerAadhaarHash}
                    </span>
                  </div>
                  <div className="space-y-0.5 pt-2 border-t border-slate-200">
                    <span className="text-[9px] text-slate-500 uppercase font-semibold">Consensus Registry Status</span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={`w-2 h-2 rounded-full ${
                        selectedProperty.status === 'VERIFIED' ? 'bg-emerald-600' :
                        selectedProperty.status === 'DISPUTED' ? 'bg-rose-600' : 'bg-amber-600'
                      }`}></span>
                      <span className="font-extrabold text-slate-900 text-xs">
                        {selectedProperty.status === 'VERIFIED' ? 'AUTHENTICATED / VERIFIED' :
                         selectedProperty.status === 'DISPUTED' ? 'LITIGATION ONGOING / BLOCKED' : 
                         'MUTATION / TRANSIT PENDING'}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-0.5 pt-2 border-t border-slate-200">
                    <span className="text-[9px] text-slate-500 uppercase font-semibold">State Treasury Cleared Hash</span>
                    <span className="block font-mono text-[10px] font-bold text-[#C5A059] break-all">
                      {selectedProperty.blockchainHash}
                    </span>
                  </div>
                </div>

                {/* Court dispute or pending request notice */}
                {selectedProperty.status === 'DISPUTED' && selectedProperty.disputeDetails && (
                  <div className="bg-rose-50 border border-rose-300 p-3.5 rounded-lg text-xs font-sans text-rose-800 space-y-1">
                    <div className="font-bold flex items-center gap-1 text-[10px] uppercase tracking-wider">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      Legal Stay Demarcation (Active Dispute)
                    </div>
                    <p className="leading-relaxed text-[11px] font-medium text-rose-700">
                      <strong>Magistrate Notice:</strong> {selectedProperty.disputeDetails.description} (Case Ref: {selectedProperty.disputeDetails.caseNo}, filed in {selectedProperty.disputeDetails.forum}). All transfer and mortgage rights are currently frozen by authority order.
                    </p>
                  </div>
                )}

                {pendingRequests.length > 0 && (
                  <div className="bg-amber-50 border border-amber-300 p-3.5 rounded-lg text-xs font-sans text-amber-800 space-y-1">
                    <div className="font-bold flex items-center gap-1 text-[10px] uppercase tracking-wider">
                      <Lock className="w-4 h-4 text-amber-600" />
                      Pending Title Mutation Action Detected
                    </div>
                    <p className="leading-relaxed text-[11px] font-medium text-amber-700">
                      There is an ongoing ownership transfer request under process: <strong>{pendingRequests[0].id}</strong>, routing ownership from <strong>{pendingRequests[0].sellerName}</strong> to <strong>{pendingRequests[0].buyerName}</strong> (Sale Price: {formatINR(pendingRequests[0].salePrice)}). Current Stage: <em>{pendingRequests[0].status.replace(/_/g, ' ')}</em>.
                    </p>
                  </div>
                )}
              </div>

              {/* SECTION III: Complete Crytographic Provenance (Title Chain) */}
              <div className="space-y-3 print-avoid-break">
                <h3 className="text-xs font-sans font-bold text-slate-800 uppercase tracking-widest border-b border-slate-300 pb-1">
                  III. IMMUTABLE DEED MUTATION HISTORY (LEDGER CHAIN)
                </h3>
                <div className="space-y-4 font-sans">
                  {blocksForProperty.map((block, idx) => (
                    <div 
                      key={block.index} 
                      className="border border-slate-300 rounded-lg p-4 bg-slate-50/50 space-y-3 relative overflow-hidden"
                    >
                      {/* Block index tag */}
                      <div className="absolute top-3 right-3 text-[9px] font-mono font-bold bg-slate-200 text-slate-800 px-2 py-0.5 rounded border border-slate-300">
                        LEDGER BLOCK #{block.index}
                      </div>

                      {/* Header info */}
                      <div className="flex items-center gap-1.5 text-xs">
                        <Layers className="w-4 h-4 text-slate-600" />
                        <div>
                          <span className="font-bold text-slate-900 uppercase text-[10px]">Mutation transaction block</span>
                          <span className="block text-[9px] font-mono text-slate-500">TXID: {block.transactionId} | CONSENSUS: {block.timestamp}</span>
                        </div>
                      </div>

                      {/* Payload detail grid */}
                      <div className="grid grid-cols-4 gap-2 text-[10px] border-t border-slate-200/80 pt-2 text-slate-700">
                        <div>
                          <span className="text-slate-400 block font-bold text-[8px] uppercase">Previous Title Holder</span>
                          <span className="font-semibold text-slate-800">{block.sellerName}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-bold text-[8px] uppercase">New Title Holder</span>
                          <span className="font-semibold text-slate-950 font-bold">{block.buyerName}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-bold text-[8px] uppercase">Mutual Deed Price</span>
                          <span className="font-bold text-slate-900">{formatINR(block.salePrice)}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-bold text-[8px] uppercase">Stamp Duty Settled</span>
                          <span className="font-bold text-emerald-700">₹{block.stampDuty.toLocaleString()}</span>
                        </div>
                      </div>

                      {block.remarks && (
                        <p className="text-[10px] italic text-slate-600 border-l-2 border-slate-300 pl-2 leading-relaxed bg-slate-100/50 py-1 rounded-r">
                          &ldquo;{block.remarks}&rdquo;
                        </p>
                      )}

                      {/* Cryptographic hashes */}
                      <div className="text-[9px] font-mono space-y-1 pt-2 border-t border-slate-100 leading-tight">
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400 font-bold uppercase shrink-0">PREV BLOCK LINK HASH:</span>
                          <span className="break-all text-slate-600 text-right">{block.previousHash}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-800 font-extrabold uppercase shrink-0">COMPUTED BLOCK HASH:</span>
                          <span className="break-all text-slate-950 font-extrabold text-right">{block.hash}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION IV: Government Attestation Block */}
              <div className="pt-4 border-t border-slate-300 print-avoid-break">
                <div className="grid grid-cols-10 gap-6 items-center">
                  
                  {/* Left Column: Signatures & Signatures */}
                  <div className="col-span-7 grid grid-cols-2 gap-4 text-[10px] font-sans">
                    <div className="space-y-6">
                      <div className="h-9 border-b border-dashed border-slate-400 flex items-end justify-center">
                        <span className="text-[9px] font-mono text-slate-400">UIDAI-eSign Secured</span>
                      </div>
                      <div className="text-center">
                        <strong className="block text-slate-900 uppercase">Circle Officer / Registrar</strong>
                        <span className="text-slate-500 block">DharaSetu State Node Node-UP71</span>
                        <span className="text-[8px] text-slate-400 block">Digital Stamp v2.10</span>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="h-9 border-b border-dashed border-slate-400 flex items-end justify-center">
                        <span className="text-[9px] font-mono text-emerald-600 font-bold">CHAIN_INTEITY_OK</span>
                      </div>
                      <div className="text-center">
                        <strong className="block text-slate-900 uppercase">Circle Revenue Inspector</strong>
                        <span className="text-slate-500 block">Consensus Auditor</span>
                        <span className="text-[8px] text-slate-400 block">Audit Date: {new Date().toLocaleDateString('en-IN')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: QR Code Seal */}
                  <div className="col-span-3 text-center space-y-1">
                    <div className="border border-slate-300 p-1.5 bg-white inline-block rounded shadow-sm">
                      {qrCodeDataUrl ? (
                        <img src={qrCodeDataUrl} alt="Audit QR Seal" referrerPolicy="no-referrer" className="w-24 h-24 mx-auto" />
                      ) : (
                        <div className="w-24 h-24 flex items-center justify-center text-[8px] text-slate-400">Loading QR...</div>
                      )}
                    </div>
                    <span className="text-[8px] text-slate-500 font-sans block uppercase font-bold tracking-wider">
                      Scanned Deed Audit Seal
                    </span>
                  </div>

                </div>
              </div>

              {/* SECTION V: Disclaimer */}
              <div className="text-[8px] font-sans text-slate-500 leading-relaxed text-center pt-2 border-t border-slate-200">
                <strong>DISCLAIMER & ATTESTATION:</strong> This computer-generated certificate is compiled directly from the decentralized, multi-signature immutable State land registry ledger nodes. The ledger chain cryptographic hashes provide absolute defense against retroactive tampering. Authenticity can be publicly validated by scanning the secure QR code or visiting the DharaSetu verification node.
              </div>

            </div>
          </div>

        </div>

        {/* Modal Footer bar */}
        <div className="bg-[#141415] border-t border-[#2A2A2A] px-6 py-4 flex justify-end gap-2 shrink-0 no-print">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1C1C1E] border border-[#2A2A2A] text-slate-300 hover:text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer font-sans"
          >
            Close Preview
          </button>
          <button
            onClick={() => generateLedgerPDF(selectedProperty, ledgerBlocks)}
            className="px-4 py-2 bg-gradient-to-r from-[#C5A059] to-[#9E7C3F] hover:from-[#d1ac64] hover:to-[#aa8848] text-black font-extrabold text-xs uppercase tracking-wider rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-lg font-sans"
          >
            <Download className="w-4 h-4 stroke-[2.5]" />
            Download Direct PDF
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-[#1C1C1E] hover:bg-[#252528] border border-[#2A2A2A] text-slate-300 hover:text-white font-extrabold text-xs uppercase tracking-wider rounded-lg transition-all flex items-center gap-1.5 cursor-pointer font-sans"
          >
            <Printer className="w-4 h-4 stroke-[2.5]" />
            Print / Save
          </button>
        </div>

      </div>
    </div>
  );
}
