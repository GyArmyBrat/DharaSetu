import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { 
  Search, 
  MapPin, 
  User, 
  Hash, 
  Calendar, 
  Clock, 
  Download, 
  Printer, 
  FileText, 
  ShieldCheck, 
  ShieldAlert, 
  Upload, 
  AlertTriangle, 
  ArrowRight,
  PlusCircle,
  HelpCircle,
  TrendingUp,
  Inbox,
  UserCheck,
  CheckCircle2,
  FileCheck,
  BookOpen,
  Lock,
  Compass
} from 'lucide-react';
import { LandRecord, LedgerBlock, TransferRequest, LockerDocument, Complaint } from '../types';
import { formatINR, maskAadhaar, generateIPFSHash } from '../utils';
import MapComponent from './MapComponent';
import PrintableChainCertificate from './PrintableChainCertificate';

interface CitizenPortalProps {
  landRecords: LandRecord[];
  ledgerBlocks: LedgerBlock[];
  transferRequests: TransferRequest[];
  lockerDocuments: LockerDocument[];
  complaints: Complaint[];
  currentUser: any;
  onSubmitTransfer: (
    propertyId: string,
    buyerName: string,
    buyerAadhaar: string,
    salePrice: number,
    stampDuty: number,
    documentFile: { name: string; sizeKb: number }
  ) => { success: boolean; error?: string; request?: TransferRequest };
  onSubmitComplaint: (propertyId: string | undefined, category: any, description: string) => { success: boolean };
  onVerifyEsignOtp: (requestId: string, code: string) => { success: boolean; error?: string };
  onViewPropertyVerify: (propertyId: string, hash: string) => void;
}

export default function CitizenPortal({
  landRecords,
  ledgerBlocks,
  transferRequests,
  lockerDocuments,
  complaints,
  currentUser,
  onSubmitTransfer,
  onSubmitComplaint,
  onVerifyEsignOtp,
  onViewPropertyVerify
}: CitizenPortalProps) {
  const [activeTab, setActiveTab] = useState<'EXPLORER' | 'MUTATION' | 'INHERITANCE' | 'LOCKER' | 'GRIEVANCES'>('EXPLORER');
  
  // State for search explorer
  const [searchTerm, setSearchTerm] = useState("");
  const [stateFilter, setStateFilter] = useState("All");
  const [selectedProperty, setSelectedProperty] = useState<LandRecord | null>(null);
  
  // Property Digital Card QR state
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState("");
  const [showCardModal, setShowCardModal] = useState(false);
  const [isCertOpen, setIsCertOpen] = useState(false);

  // State for Transfer Application Form
  const [selectedPropId, setSelectedPropId] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [buyerAadhaar, setBuyerAadhaar] = useState("");
  const [salePrice, setSalePrice] = useState<number>(0);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; sizeKb: number } | null>(null);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState<TransferRequest | null>(null);

  // OTP confirmation sub-state
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState("");
  const [otpSuccess, setOtpSuccess] = useState(false);

  // Inheritance Application state
  const [deceasedName, setDeceasedName] = useState("");
  const [relationship, setRelationship] = useState("Son");
  const [affidavitFile, setAffidavitFile] = useState<string>("");
  const [inheritancePropId, setInheritancePropId] = useState("");
  const [inheritanceSuccess, setInheritanceSuccess] = useState(false);

  // Complaints form state
  const [complaintPropId, setComplaintPropId] = useState("");
  const [complaintCategory, setComplaintCategory] = useState<'Encroachment' | 'Illegal Boundary Shift' | 'Fraudulent Double Registry' | 'Inheritance Issue'>('Encroachment');
  const [complaintDesc, setComplaintDesc] = useState("");
  const [complaintSuccess, setComplaintSuccess] = useState(false);

  // Filter properties for search
  const filteredRecords = landRecords.filter(record => {
    const matchesState = stateFilter === 'All' || record.state === stateFilter;
    const matchesSearch = 
      record.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.khasraNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.village.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.district.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesState && matchesSearch;
  });

  // Calculate Stamp Duty Rate depending on State
  const getStampDutyRate = (stateName: string) => {
    switch (stateName) {
      case 'Uttar Pradesh': return 0.07; // 7%
      case 'Bihar': return 0.08; // 8%
      case 'Jharkhand': return 0.06; // 6%
      case 'Madhya Pradesh': return 0.06; // 6%
      case 'Rajasthan': return 0.07; // 7%
      case 'Chhattisgarh': return 0.05; // 5%
      default: return 0.06;
    }
  };

  const selectedTransferProperty = landRecords.find(p => p.id === selectedPropId);
  const stampDutyRate = selectedTransferProperty ? getStampDutyRate(selectedTransferProperty.state) : 0.06;
  const stampDutyAmount = salePrice * stampDutyRate;

  // Initialize first property selected
  useEffect(() => {
    if (filteredRecords.length > 0 && !selectedProperty) {
      setSelectedProperty(filteredRecords[0]);
    }
  }, [filteredRecords, selectedProperty]);

  // Generate QR Code dynamically when property card is requested
  useEffect(() => {
    if (selectedProperty) {
      // Encode standard verification link that scans to public verification page
      const verificationUrl = `${window.location.origin}/verify?id=${selectedProperty.id}&hash=${selectedProperty.blockchainHash}`;
      QRCode.toDataURL(verificationUrl, {
        width: 180,
        margin: 1,
        color: {
          dark: '#141415',
          light: '#F1F1F1'
        }
      })
      .then(url => setQrCodeDataUrl(url))
      .catch(err => console.error("Error generating QR", err));
    }
  }, [selectedProperty]);

  // Handle transfer submit
  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess(null);

    if (!selectedPropId) {
      setFormError("Please select a land property plot from your registered holdings.");
      return;
    }
    if (!buyerName.trim()) {
      setFormError("Buyer Full Name is required to formulate the sale deed.");
      return;
    }
    if (buyerAadhaar.length !== 12) {
      setFormError("Buyer Aadhaar Number must be exactly 12 digits for UIDAI eSign check.");
      return;
    }
    if (salePrice <= 0) {
      setFormError("Please enter a valid Mutual Transaction Sale Price.");
      return;
    }
    if (!uploadedFile) {
      setFormError("Please upload a scanned copy of the Sale Deed / Registry Agreement.");
      return;
    }

    const res = onSubmitTransfer(
      selectedPropId,
      buyerName,
      buyerAadhaar,
      salePrice,
      stampDutyAmount,
      uploadedFile
    );

    if (res.success && res.request) {
      setFormSuccess(res.request);
      setOtpCode("");
      setOtpError("");
      setOtpSuccess(false);
    } else {
      setFormError(res.error || "Execution error. Please check parameters.");
    }
  };

  // Handle OTP confirm
  const handleOtpVerify = () => {
    if (!formSuccess) return;
    setOtpError("");

    const res = onVerifyEsignOtp(formSuccess.id, otpCode);
    if (res.success) {
      setOtpSuccess(true);
      // reset form values
      setSelectedPropId("");
      setBuyerName("");
      setBuyerAadhaar("");
      setSalePrice(0);
      setUploadedFile(null);
    } else {
      setOtpError(res.error || "Incorrect OTP eSign code.");
    }
  };

  // Handle inheritance apply
  const handleInheritanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inheritancePropId || !deceasedName.trim()) return;

    setInheritanceSuccess(true);
    setTimeout(() => {
      setInheritanceSuccess(false);
      setDeceasedName("");
      setInheritancePropId("");
    }, 4000);
  };

  // Handle complaint submit
  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintDesc.trim()) return;

    onSubmitComplaint(
      complaintPropId ? complaintPropId : undefined,
      complaintCategory,
      complaintDesc
    );

    setComplaintSuccess(true);
    setComplaintDesc("");
    setComplaintPropId("");
    setTimeout(() => setComplaintSuccess(false), 4000);
  };

  // Filter transfer requests submitted by current citizen
  const citizenRequests = transferRequests.filter(req => 
    req.sellerName === currentUser.fullName || req.buyerName === currentUser.fullName
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 text-left">
      {/* Sidebar with Navigation & Quick stats */}
      <div className="lg:col-span-1 space-y-6">
        {/* Profile Card */}
        <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/30 rounded-full flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-[#F1F1F1] text-sm truncate">
                {currentUser.fullName}
              </h4>
              <p className="text-[10px] text-[#C5A059] font-mono uppercase tracking-wider font-bold">
                Citizen Portal Node
              </p>
            </div>
          </div>

          <div className="border-t border-[#2A2A2A]/50 pt-3.5 space-y-2 text-xs text-[#888888]">
            <div className="flex justify-between font-mono">
              <span>AADHAAR:</span>
              <span className="text-white">{maskAadhaar(currentUser.aadhaarNumber)}</span>
            </div>
            {currentUser.isFarmer && (
              <div className="flex justify-between items-center">
                <span>FARMER STATUS:</span>
                <span className="text-emerald-400 text-[10px] font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/25 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  PM-KISAN LINKED
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Dashboard Navigation */}
        <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl overflow-hidden">
          <button
            onClick={() => setActiveTab('EXPLORER')}
            className={`w-full p-4 text-left font-serif text-sm font-semibold border-b border-[#2A2A2A]/50 flex items-center gap-3 cursor-pointer transition-all ${
              activeTab === 'EXPLORER' ? 'bg-[#1C1C1E] text-[#C5A059]' : 'text-[#888888] hover:text-white hover:bg-[#1C1C1E]/30'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" />
            Bhu-Naksha Explorer
          </button>
          <button
            onClick={() => setActiveTab('MUTATION')}
            className={`w-full p-4 text-left font-serif text-sm font-semibold border-b border-[#2A2A2A]/50 flex items-center gap-3 cursor-pointer transition-all ${
              activeTab === 'MUTATION' ? 'bg-[#1C1C1E] text-[#C5A059]' : 'text-[#888888] hover:text-white hover:bg-[#1C1C1E]/30'
            }`}
          >
            <PlusCircle className="w-4 h-4 shrink-0" />
            Apply Sale/Transfer
          </button>
          <button
            onClick={() => setActiveTab('INHERITANCE')}
            className={`w-full p-4 text-left font-serif text-sm font-semibold border-b border-[#2A2A2A]/50 flex items-center gap-3 cursor-pointer transition-all ${
              activeTab === 'INHERITANCE' ? 'bg-[#1C1C1E] text-[#C5A059]' : 'text-[#888888] hover:text-white hover:bg-[#1C1C1E]/30'
            }`}
          >
            <UserCheck className="w-4 h-4 shrink-0" />
            Apply Inheritance (Fauti)
          </button>
          <button
            onClick={() => setActiveTab('LOCKER')}
            className={`w-full p-4 text-left font-serif text-sm font-semibold border-b border-[#2A2A2A]/50 flex items-center gap-3 cursor-pointer transition-all ${
              activeTab === 'LOCKER' ? 'bg-[#1C1C1E] text-[#C5A059]' : 'text-[#888888] hover:text-white hover:bg-[#1C1C1E]/30'
            }`}
          >
            <FileCheck className="w-4 h-4 shrink-0" />
            Digital Locker (e-Manjusha)
          </button>
          <button
            onClick={() => setActiveTab('GRIEVANCES')}
            className={`w-full p-4 text-left font-serif text-sm font-semibold flex items-center gap-3 cursor-pointer transition-all ${
              activeTab === 'GRIEVANCES' ? 'bg-[#1C1C1E] text-[#C5A059]' : 'text-[#888888] hover:text-white hover:bg-[#1C1C1E]/30'
            }`}
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Grievances & Complaints
          </button>
        </div>

        {/* Farmer PM-Kisan Info Panel */}
        {currentUser.isFarmer && (
          <div className="bg-emerald-950/10 border border-emerald-500/20 rounded-2xl p-5 space-y-3">
            <h5 className="text-xs font-serif font-bold text-emerald-400 flex items-center gap-1.5 uppercase">
              <TrendingUp className="w-4 h-4" />
              PM-KISAN Samman Nidhi
            </h5>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Based on active blockchain land holding verification, your node is verified for Direct Benefit Transfer of ₹6,000/- annually.
            </p>
            <div className="p-3 bg-emerald-500/5 border border-emerald-500/25 rounded-xl text-center">
              <span className="text-[10px] text-slate-400 block font-mono">LATEST DBT TRANSFER</span>
              <span className="text-sm font-bold text-emerald-400">₹2,000 (Installment XVII)</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Workspace Workspace Area */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* Bhu-Naksha Search Explorer Tab */}
        {activeTab === 'EXPLORER' && (
          <div className="space-y-6">
            {/* Search inputs */}
            <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-lg font-serif font-bold text-[#F1F1F1]">
                National Property Ledger Registry
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4">
                  <select
                    value={stateFilter}
                    onChange={(e) => setStateFilter(e.target.value)}
                    className="w-full text-xs bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-3 text-[#E5E5E5] focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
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
                <div className="md:col-span-8 relative">
                  <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#666666]" />
                  <input
                    type="text"
                    placeholder="Search land by Khasra/Plot number, village, district, or owner's name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full text-xs pl-10 pr-4 py-3 bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg text-[#E5E5E5] placeholder-[#666666] focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                  />
                </div>
              </div>
            </div>

            {/* Main Interactive Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Properties list sidebar */}
              <div className="md:col-span-5 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-4 max-h-[580px] overflow-y-auto space-y-2">
                <h4 className="text-[10px] font-mono font-bold text-[#666666] uppercase tracking-wider mb-2 px-1">
                  Registered Holdings ({filteredRecords.length})
                </h4>

                {filteredRecords.length === 0 ? (
                  <div className="text-center py-12 text-[#666666] text-xs">
                    No registered properties match search criteria.
                  </div>
                ) : (
                  filteredRecords.map(record => (
                    <button
                      key={record.id}
                      onClick={() => setSelectedProperty(record)}
                      className={`w-full cursor-pointer p-3.5 rounded-xl border text-left transition-all ${
                        selectedProperty?.id === record.id
                          ? 'bg-[#1C1C1E] border-[#C5A059]'
                          : 'bg-[#141415]/50 border-[#2A2A2A]/60 hover:border-[#888888]/30'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-1">
                        <div>
                          <h5 className="font-bold text-xs text-[#F1F1F1]">Plot Khasra {record.khasraNo}</h5>
                          <p className="text-[10px] font-mono text-[#888888] mt-0.5">{record.id}</p>
                        </div>
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                          record.status === 'VERIFIED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          record.status === 'DISPUTED' ? 'bg-rose-500/10 text-rose-400 border-rose-500/25' : 
                          'bg-amber-500/10 text-amber-400 border-amber-500/25'
                        }`}>
                          {record.status}
                        </span>
                      </div>
                      <div className="flex justify-between items-end mt-2.5 text-[10px] text-[#888888]">
                        <span>Owner: <strong className="text-slate-300">{record.ownerName}</strong></span>
                        <span className="font-mono">{record.district}, {record.state.substring(0, 4)}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>

              {/* Selected Property Detail Area */}
              <div className="md:col-span-7 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 space-y-5">
                {selectedProperty ? (
                  <>
                    <div className="flex justify-between items-start gap-2 border-b border-[#2A2A2A]/50 pb-3.5">
                      <div>
                        <span className="text-[9px] font-mono font-bold text-[#888888] uppercase tracking-wider block">BHU-NAKSHA SPECIFICS</span>
                        <h4 className="text-lg font-serif font-extrabold text-[#F1F1F1] mt-0.5">
                          Khasra Plot No {selectedProperty.khasraNo}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Print Ledger Chain Certificate */}
                        <button
                          onClick={() => setIsCertOpen(true)}
                          className="text-xs text-[#C5A059] bg-[#C5A059]/10 border border-[#C5A059]/25 hover:bg-[#C5A059]/20 px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-bold uppercase tracking-wider cursor-pointer transition-colors"
                          title="Generate official printable ledger chain report"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Download Audit PDF
                        </button>

                        {/* Deed Card */}
                        <button
                          onClick={() => setShowCardModal(true)}
                          className="text-xs text-slate-300 bg-[#1C1C1E] border border-[#2A2A2A] hover:bg-[#2A2A2A] px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-bold uppercase tracking-wider cursor-pointer transition-colors"
                        >
                          <Printer className="w-3.5 h-3.5 stroke-[2.5]" />
                          Deed Card
                        </button>
                      </div>
                    </div>

                    {/* Integrated mini GIS Map */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono text-[#666666] font-bold uppercase tracking-wider block">GIS Sat Geometry mapping</span>
                      <MapComponent 
                        properties={landRecords} 
                        selectedProperty={selectedProperty} 
                        height="180px"
                        zoomLevel={15}
                      />
                    </div>

                    {/* Details grid */}
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-[#1C1C1E] p-3 rounded-xl border border-[#2A2A2A] flex items-center gap-2.5">
                        <User className="w-4 h-4 text-[#C5A059]" />
                        <div>
                          <span className="text-[#666666] block text-[9px] font-semibold">OWNER REGISTERED</span>
                          <span className="font-semibold text-white truncate max-w-[140px] block">{selectedProperty.ownerName}</span>
                        </div>
                      </div>
                      <div className="bg-[#1C1C1E] p-3 rounded-xl border border-[#2A2A2A] flex items-center gap-2.5">
                        <MapPin className="w-4 h-4 text-[#C5A059]" />
                        <div>
                          <span className="text-[#666666] block text-[9px] font-semibold">VILLAGE / REGION</span>
                          <span className="font-semibold text-white">{selectedProperty.village}</span>
                        </div>
                      </div>
                      <div className="bg-[#1C1C1E] p-3 rounded-xl border border-[#2A2A2A] flex items-center gap-2.5">
                        <Hash className="w-4 h-4 text-[#C5A059]" />
                        <div>
                          <span className="text-[#666666] block text-[9px] font-semibold">KHATA HOLDING NO</span>
                          <span className="font-semibold text-white font-mono">{selectedProperty.khataNo}</span>
                        </div>
                      </div>
                      <div className="bg-[#1C1C1E] p-3 rounded-xl border border-[#2A2A2A] flex items-center gap-2.5">
                        <Compass className="w-4 h-4 text-[#C5A059]" />
                        <div>
                          <span className="text-[#666666] block text-[9px] font-semibold">SURVEY AREA</span>
                          <span className="font-semibold text-white">{selectedProperty.areaSqMtr.toLocaleString()} m²</span>
                        </div>
                      </div>
                    </div>

                    {/* Active Court Stay Alert Block */}
                    {selectedProperty.status === 'DISPUTED' && selectedProperty.disputeDetails && (
                      <div className="bg-rose-950/15 border border-rose-500/25 p-4 rounded-xl space-y-2 text-rose-400">
                        <div className="flex items-center gap-2 font-bold uppercase text-[10px] tracking-wider">
                          <AlertTriangle className="w-4.5 h-4.5 text-rose-400 animate-pulse" />
                          🔴 COURT STAY ACTIVE - ALL MUTATIONS BLOCKED
                        </div>
                        <p className="text-[11px] leading-relaxed text-rose-200/80">
                          {selectedProperty.disputeDetails.description}
                        </p>
                        <div className="grid grid-cols-2 text-[10px] font-mono pt-1 text-rose-400/80">
                          <div>Case: {selectedProperty.disputeDetails.caseNo}</div>
                          <div>Forum: {selectedProperty.disputeDetails.forum}</div>
                        </div>
                      </div>
                    )}

                    {/* Timeline Transaction History */}
                    <div className="space-y-2.5 pt-3 border-t border-[#2A2A2A]/50">
                      <h5 className="text-[10px] font-mono text-[#666666] font-bold uppercase tracking-wider flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        Blockchain mutation history log
                      </h5>

                      <div className="space-y-1.5 font-mono text-[10px]">
                        {ledgerBlocks.filter(b => b.propertyId === selectedProperty.id).length === 0 ? (
                          <div className="p-3 bg-[#1C1C1E] rounded-lg text-[#666666] italic text-center">
                            This is a settlement genesis deed block. No prior transactions.
                          </div>
                        ) : (
                          ledgerBlocks.filter(b => b.propertyId === selectedProperty.id).map(block => (
                            <div key={block.index} className="p-3 bg-[#1C1C1E] rounded-xl border border-[#2A2A2A] flex items-center justify-between gap-2">
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[#C5A059] font-bold">BLOCK #{block.index}</span>
                                  <span className="text-[#666666] font-normal">TX: {block.transactionId}</span>
                                </div>
                                <div className="text-[#888888]">
                                  Route: {block.sellerName} <ArrowRight className="w-3 h-3 inline text-[#666666]" /> <strong className="text-white">{block.buyerName}</strong>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-[#C5A059] font-bold">{formatINR(block.salePrice)}</div>
                                <div className="text-[9px] text-[#666666]">{block.timestamp}</div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-24 text-[#666666]">
                    Select a holding plot to view details and verify deeds.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Transfer/Sale Request Form */}
        {activeTab === 'MUTATION' && (
          <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="text-xl font-serif font-bold text-[#F1F1F1]">
                Execute Smart Mutation Contract
              </h3>
              <p className="text-xs text-[#888888] mt-1 leading-relaxed">
                Formulate a digital sale deed and register transfer request directly to the sub-district government registrar. Automatic calculations will calculate required Stamp Duty, and require your simulated Aadhaar OTP digital signature before dispatching.
              </p>
            </div>

            {formSuccess ? (
              <div className="space-y-5">
                {/* OTP Verification screen */}
                {!otpSuccess ? (
                  <div className="bg-[#1C1C1E] border border-amber-500/20 p-6 rounded-2xl space-y-4 max-w-xl mx-auto">
                    <div className="text-center space-y-1">
                      <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto border border-amber-500/20 mb-2">
                        <Lock className="w-6 h-6 animate-pulse" />
                      </div>
                      <h4 className="font-serif font-bold text-[#F1F1F1]">Aadhaar eSign Authentication Protocol</h4>
                      <p className="text-xs text-[#888888]">
                        A mock verification OTP was dispatched to your Aadhaar-linked phone.
                      </p>
                    </div>

                    <div className="bg-[#141415] p-3 rounded-lg border border-[#2A2A2A] text-center font-mono text-xs">
                      <span className="text-[#888888]">SIMULATED OTP DISPATCH:</span>{' '}
                      <strong className="text-[#C5A059] text-sm animate-pulse">{formSuccess.otpCode}</strong>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#888888]">Enter 4-Digit Verification OTP</label>
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="••••"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                        className="w-full text-center font-mono font-bold tracking-widest text-lg bg-[#141415] border border-[#2A2A2A] rounded-lg py-2.5 text-white focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                      />
                      {otpError && <p className="text-xs text-rose-400 font-semibold">{otpError}</p>}
                    </div>

                    <button
                      onClick={handleOtpVerify}
                      className="w-full py-2.5 bg-[#C5A059] hover:bg-[#C5A059]/90 text-black font-bold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      Verify & Sign Digitally
                    </button>
                  </div>
                ) : (
                  <div className="bg-emerald-950/10 border border-emerald-500/20 p-8 rounded-2xl text-center space-y-4 max-w-md mx-auto">
                    <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-serif font-extrabold text-[#F1F1F1]">eSign Verified & Dispatched</h4>
                      <p className="text-xs text-[#888888]">
                        Transfer contract {formSuccess.id} successfully lodged with cryptographic stamp duty calculated.
                      </p>
                    </div>
                    <button
                      onClick={() => setFormSuccess(null)}
                      className="text-xs text-[#C5A059] hover:underline font-bold"
                    >
                      Execute Another Transfer
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleTransferSubmit} className="space-y-5">
                {formError && (
                  <div className="p-3.5 bg-rose-500/15 text-rose-400 text-xs font-semibold rounded-lg border border-rose-500/25">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Select Plot */}
                  <div>
                    <label className="block text-xs font-semibold text-[#888888] mb-1">Select Property Plot to Sell</label>
                    <select
                      value={selectedPropId}
                      onChange={(e) => setSelectedPropId(e.target.value)}
                      className="w-full text-xs bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-white focus:outline-none"
                    >
                      <option value="">-- Choose registered holding --</option>
                      {landRecords.filter(p => p.ownerName === currentUser.fullName).map(p => (
                        <option key={p.id} value={p.id}>
                          Plot {p.khasraNo} — {p.village} ({p.areaSqMtr} m²)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Mutual Price */}
                  <div>
                    <label className="block text-xs font-semibold text-[#888888] mb-1">Mutual Sale Price (INR)</label>
                    <input
                      type="number"
                      placeholder="e.g. 1500000"
                      value={salePrice || ""}
                      onChange={(e) => setSalePrice(Number(e.target.value))}
                      className="w-full text-xs bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-white focus:outline-none"
                    />
                  </div>

                  {/* Buyer Name */}
                  <div>
                    <label className="block text-xs font-semibold text-[#888888] mb-1">Buyer Full Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Chandra Agrawal"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="w-full text-xs bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-white focus:outline-none"
                    />
                  </div>

                  {/* Buyer Aadhaar */}
                  <div>
                    <label className="block text-xs font-semibold text-[#888888] mb-1">Buyer Aadhaar Number</label>
                    <input
                      type="text"
                      maxLength={12}
                      placeholder="e.g. 12-digit UIDAI number"
                      value={buyerAadhaar}
                      onChange={(e) => setBuyerAadhaar(e.target.value.replace(/\D/g, ''))}
                      className="w-full text-xs font-mono bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Stamp Duty details */}
                {selectedTransferProperty && (
                  <div className="bg-emerald-500/5 border border-emerald-500/25 p-4 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <h5 className="font-bold text-emerald-400">Automated Stamp Duty calculation:</h5>
                      <p className="text-[10px] text-slate-400">Based on State Rate of {(stampDutyRate*100).toFixed(0)}% in {selectedTransferProperty.state}</p>
                    </div>
                    <span className="font-mono text-emerald-400 font-extrabold text-sm">{formatINR(stampDutyAmount)}</span>
                  </div>
                )}

                {/* File Upload deed */}
                <div>
                  <label className="block text-xs font-semibold text-[#888888] mb-1.5">Upload Scanned Sale Deed Agreement</label>
                  <div className="border border-dashed border-[#2A2A2A] hover:border-[#C5A059]/40 rounded-xl p-6 text-center space-y-2 bg-[#1C1C1E]/50 transition-colors">
                    <Upload className="w-7 h-7 text-[#666666] mx-auto" />
                    <div className="text-xs text-[#888888]">
                      {uploadedFile ? (
                        <p className="text-[#C5A059] font-bold">✓ Selected: {uploadedFile.name} ({uploadedFile.sizeKb} KB)</p>
                      ) : (
                        <p>Drag and drop or <span className="text-[#C5A059] underline cursor-pointer">browse file</span> to simulate IPFS upload</p>
                      )}
                    </div>
                    <input
                      type="file"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setUploadedFile({ name: file.name, sizeKb: Math.floor(file.size / 1024) });
                        }
                      }}
                      className="hidden"
                      id="sale-deed-file"
                    />
                    <label htmlFor="sale-deed-file" className="block text-[10px] text-[#666666] cursor-pointer">
                      Supports PDF, PNG, JPG up to 10MB
                    </label>
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full py-3 bg-[#C5A059] hover:bg-[#C5A059]/90 text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-colors cursor-pointer shadow-md"
                >
                  Generate Deed & Request OTP eSign
                </button>
              </form>
            )}
          </div>
        )}

        {/* Legal Heir Inheritance (Fauti) Portal */}
        {activeTab === 'INHERITANCE' && (
          <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="text-xl font-serif font-bold text-[#F1F1F1]">
                Legal Heir Inheritance Register (Simulated Fauti Mutation)
              </h3>
              <p className="text-xs text-[#888888] mt-1 leading-relaxed">
                In rural India, transferring dead ancestor property (Fauti) is a massive source of local corruption. Lodge automated inheritance mutations directly by uploading Death Certificates and Legal Heir affidavits securely linked under simulated IPFS addressing.
              </p>
            </div>

            {inheritanceSuccess ? (
              <div className="bg-emerald-950/10 border border-emerald-500/20 p-8 rounded-2xl text-center space-y-3 max-w-md mx-auto">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="font-serif font-bold text-white">Inheritance Petition Logged</h4>
                <p className="text-xs text-[#888888]">
                  Death Certificate verified successfully. Your SDM registrar petition was registered under Ticket ID #FAUTI-{Math.floor(1000 + Math.random() * 9000)}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleInheritanceSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#888888] mb-1">Deceased Relative Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Late Omprakash Yadav"
                      value={deceasedName}
                      onChange={(e) => setDeceasedName(e.target.value)}
                      className="w-full text-xs bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#888888] mb-1">Select Deceased Relative's Khasra</label>
                    <select
                      required
                      value={inheritancePropId}
                      onChange={(e) => setInheritancePropId(e.target.value)}
                      className="w-full text-xs bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-white focus:outline-none"
                    >
                      <option value="">-- Select Plot --</option>
                      {landRecords.filter(p => p.ownerName !== currentUser.fullName).slice(0, 3).map(p => (
                        <option key={p.id} value={p.id}>
                          Plot {p.khasraNo} (Current Owner: {p.ownerName})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#888888] mb-1">Your Relationship with Deceased</label>
                    <select
                      value={relationship}
                      onChange={(e) => setRelationship(e.target.value)}
                      className="w-full text-xs bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-white focus:outline-none"
                    >
                      <option value="Son">Son (Legal Heir Category I)</option>
                      <option value="Daughter">Daughter (Legal Heir Category I)</option>
                      <option value="Spouse">Spouse (Legal Heir Category I)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#888888] mb-1">Death Certificate Registry ID</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. MCD/GKP-8914-2025"
                      className="w-full text-xs bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#888888] mb-1">Attach Signed Legal Heir affidavit (Vilasatnama)</label>
                  <div className="border border-dashed border-[#2A2A2A] p-5 text-center bg-[#1C1C1E]/50 rounded-xl">
                    <FileText className="w-6 h-6 text-[#666666] mx-auto mb-1" />
                    <span className="text-xs text-[#888888] block">Drag Affidavit PDF here to calculate IPFS address</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#C5A059] hover:bg-[#C5A059]/90 text-black font-bold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                >
                  Lodged Petition under e-Swaraj Act
                </button>
              </form>
            )}
          </div>
        )}

        {/* Unified Digital Locker */}
        {activeTab === 'LOCKER' && (
          <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="text-xl font-serif font-bold text-[#F1F1F1]">
                Cryptographic Document Vault (IPFS-style e-Manjusha)
              </h3>
              <p className="text-xs text-[#888888] mt-1 leading-relaxed">
                All land records, survey maps, tax receipts, and registered deeds are encrypted and stored via simulated content-addressable hashes. Real-world upgrades can easily interface this with IPFS and Filecoin nodes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lockerDocuments.map(doc => (
                <div key={doc.id} className="p-4 bg-[#1C1C1E] border border-[#2A2A2A] rounded-xl space-y-3 relative overflow-hidden">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-[#C5A059]/10 border border-[#C5A059]/20 text-[#C5A059] rounded-lg">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-serif font-bold text-white truncate max-w-[190px]">{doc.title}</h4>
                      <p className="text-[9px] font-mono text-[#888888]">{doc.category} | {doc.sizeKb} KB</p>
                    </div>
                  </div>

                  <div className="bg-[#141415] p-2 rounded border border-[#2A2A2A] font-mono text-[9px] text-[#666666] truncate select-all">
                    IPFS_HASH: <span className="text-[#C5A059]">{doc.ipfsHash}</span>
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-[#888888]">
                    <span>Linked holding: <span className="text-white font-mono">{doc.propertyId}</span></span>
                    <span>Uploaded: {doc.dateUploaded}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Complaints and Grievance Portal */}
        {activeTab === 'GRIEVANCES' && (
          <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="text-xl font-serif font-bold text-[#F1F1F1]">
                Citizen Grievance & Land Dispute Portal
              </h3>
              <p className="text-xs text-[#888888] mt-1 leading-relaxed">
                Direct ticketing node to register boundary encroachment, unauthorized claims, or fraudulent mutation attempts to the Circle Officer and District Revenue Magistrate.
              </p>
            </div>

            {complaintSuccess ? (
              <div className="bg-emerald-950/10 border border-emerald-500/20 p-8 rounded-2xl text-center space-y-3 max-w-md mx-auto">
                <CheckCircle2 className="w-11 h-11 text-emerald-400 mx-auto" />
                <h4 className="font-serif font-bold text-white">Grievance Ticket Raised</h4>
                <p className="text-xs text-[#888888]">
                  Revenue Circle Inspector has been notified. Check dynamic status logs in the bottom pane.
                </p>
              </div>
            ) : (
              <form onSubmit={handleComplaintSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#888888] mb-1">Select Related Khasra Plot (Optional)</label>
                    <select
                      value={complaintPropId}
                      onChange={(e) => setComplaintPropId(e.target.value)}
                      className="w-full text-xs bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-white focus:outline-none"
                    >
                      <option value="">-- Choose land (General Grievance) --</option>
                      {landRecords.map(p => (
                        <option key={p.id} value={p.id}>
                          Plot {p.khasraNo} ({p.village}, {p.district})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#888888] mb-1">Complaint Category</label>
                    <select
                      value={complaintCategory}
                      onChange={(e) => setComplaintCategory(e.target.value as any)}
                      className="w-full text-xs bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-white focus:outline-none"
                    >
                      <option value="Encroachment">Illegal Encroachment / Partition Breach</option>
                      <option value="Illegal Boundary Shift">Illegal Boundary Shift (Mend disputes)</option>
                      <option value="Fraudulent Double Registry">Fraudulent Dual/Double Registry Attempt</option>
                      <option value="Inheritance Issue">Delay in legal heir vilasat mutation</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#888888] mb-1">Detailed Grievance description</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Enter full dispute facts, neighboring Khasra details, SDM summons if any..."
                    value={complaintDesc}
                    onChange={(e) => setComplaintDesc(e.target.value)}
                    className="w-full text-xs bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#C5A059] hover:bg-[#C5A059]/90 text-black font-bold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                >
                  Register Grievance Ticket
                </button>
              </form>
            )}

            {/* List active grievances */}
            <div className="space-y-3 pt-3 border-t border-[#2A2A2A]/50">
              <h4 className="text-xs font-bold uppercase text-[#666666] tracking-wider font-mono">
                Your Logged Grievance Tickets ({complaints.length})
              </h4>

              <div className="space-y-2">
                {complaints.length === 0 ? (
                  <p className="text-xs text-[#666666] italic">No prior grievances logged.</p>
                ) : (
                  complaints.map(ticket => (
                    <div key={ticket.id} className="p-4 bg-[#1C1C1E] border border-[#2A2A2A] rounded-xl space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-mono text-[#C5A059] font-bold">{ticket.id}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          ticket.status === 'OPEN' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 
                          ticket.status === 'RESOLVED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25' : 
                          'bg-sky-500/10 text-sky-400'
                        }`}>
                          {ticket.status}
                        </span>
                      </div>
                      <h5 className="font-semibold text-white text-xs">{ticket.category}</h5>
                      <p className="text-[11px] text-[#888888] leading-relaxed">{ticket.description}</p>
                      
                      {ticket.officerRemarks && (
                        <div className="bg-[#141415] p-2.5 rounded border border-[#2A2A2A] text-[11px] text-emerald-400 leading-relaxed">
                          <strong>Circle Officer Resolution:</strong> {ticket.officerRemarks}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Property Digital Card Printable Modal */}
      {showCardModal && selectedProperty && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl w-full max-w-md overflow-hidden relative shadow-2xl animate-fade-in text-center">
            {/* Indian Emblem mockup */}
            <div className="h-1.5 bg-[#C5A059]"></div>

            <div className="p-6 space-y-6">
              <div className="space-y-1">
                <h4 className="font-serif font-extrabold text-base text-white">GOVERNMENT OF INDIA</h4>
                <p className="text-[10px] text-[#C5A059] font-mono tracking-wider font-bold">DIGITAL LAND RECORD CARD</p>
                <p className="text-[9px] text-[#666666]">DharaSetu Central Ledger Consensual Node</p>
              </div>

              {/* QR Code Container */}
              <div className="bg-[#F1F1F1] p-3.5 rounded-xl w-48 h-48 flex items-center justify-center mx-auto border border-[#2A2A2A] shadow-inner relative">
                {qrCodeDataUrl ? (
                  <img src={qrCodeDataUrl} alt="Land Verification QR Code" referrerPolicy="no-referrer" className="w-full h-full" />
                ) : (
                  <span className="text-xs text-slate-400">Rendering QR Code Hash...</span>
                )}
              </div>

              {/* Card Meta data */}
              <div className="bg-[#1C1C1E] p-4 rounded-xl border border-[#2A2A2A] text-left text-xs space-y-2 font-mono">
                <div className="flex justify-between border-b border-[#2A2A2A]/40 pb-1.5">
                  <span className="text-[#666666] text-[10px]">PROPERTY UNIQUE ID:</span>
                  <span className="text-[#C5A059] font-bold">{selectedProperty.id}</span>
                </div>
                <div className="flex justify-between border-b border-[#2A2A2A]/40 pb-1.5">
                  <span className="text-[#666666] text-[10px]">KHASRA / SURVEY NO:</span>
                  <span className="text-white font-bold">Plot {selectedProperty.khasraNo}</span>
                </div>
                <div className="flex justify-between border-b border-[#2A2A2A]/40 pb-1.5">
                  <span className="text-[#666666] text-[10px]">REGISTERED HOLDER:</span>
                  <span className="text-white truncate max-w-[170px]">{selectedProperty.ownerName}</span>
                </div>
                <div className="flex justify-between border-b border-[#2A2A2A]/40 pb-1.5">
                  <span className="text-[#666666] text-[10px]">SURVEY PLOT AREA:</span>
                  <span className="text-white">{selectedProperty.areaSqMtr.toLocaleString()} Sq Meters</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[#666666] text-[9px] block">LEDGER IMMUTABLE BLOCK HASH:</span>
                  <span className="text-[#C5A059] text-[9px] break-all block leading-tight font-bold select-all">{selectedProperty.blockchainHash}</span>
                </div>
              </div>

              {/* Verification Hint */}
              <p className="text-[10px] text-[#888888] leading-relaxed italic">
                Scan this QR code to route directly to DharaSetu's public node to verify signature matches. Any offline tamper voids integrity.
              </p>

              {/* Controls */}
              <div className="grid grid-cols-2 gap-2 text-xs font-bold uppercase tracking-wider">
                <button
                  onClick={() => onViewPropertyVerify(selectedProperty.id, selectedProperty.blockchainHash)}
                  className="py-2 bg-[#1C1C1E] border border-[#2A2A2A] text-white hover:border-[#C5A059] rounded-lg transition-colors cursor-pointer"
                >
                  Verify Live
                </button>
                <button
                  onClick={() => setShowCardModal(false)}
                  className="py-2 bg-[#C5A059] text-black hover:bg-[#C5A059]/90 rounded-lg transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable Chain Certificate Modal */}
      <PrintableChainCertificate
        isOpen={isCertOpen}
        onClose={() => setIsCertOpen(false)}
        selectedProperty={selectedProperty}
        ledgerBlocks={ledgerBlocks}
        transferRequests={transferRequests}
      />
    </div>
  );
}
