import React, { useState } from 'react';
import { 
  Users, 
  FileCheck, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Eye, 
  ShieldCheck, 
  ShieldAlert, 
  ArrowRight, 
  Coins, 
  Briefcase, 
  MessageSquare, 
  FileText, 
  Hammer,
  RotateCcw,
  BookOpen
} from 'lucide-react';
import { TransferRequest, LandRecord, CourtLitigation, Complaint } from '../types';
import { formatINR, maskAadhaar } from '../utils';

interface OfficerDashboardProps {
  transferRequests: TransferRequest[];
  landRecords: LandRecord[];
  courtLitigations: CourtLitigation[];
  complaints: Complaint[];
  currentUser: any;
  onVerifyDocument: (requestId: string, verified: boolean) => void;
  onApproveMutation: (requestId: string, remarks?: string) => { success: boolean; error?: string };
  onRejectMutation: (requestId: string, reason: string) => { success: boolean; error?: string };
  onRaiseCourtDispute: (
    propertyId: string,
    caseNo: string,
    forum: string,
    plaintiff: string,
    defendant: string,
    description: string
  ) => { success: boolean; error?: string };
  onResolveCourtDispute: (litigationId: string) => { success: boolean; error?: string };
  onResolveComplaint: (complaintId: string, remarks: string) => void;
}

export default function OfficerDashboard({
  transferRequests,
  landRecords,
  courtLitigations,
  complaints,
  currentUser,
  onVerifyDocument,
  onApproveMutation,
  onRejectMutation,
  onRaiseCourtDispute,
  onResolveCourtDispute,
  onResolveComplaint
}: OfficerDashboardProps) {
  const [activeTab, setActiveTab] = useState<'MUTATIONS' | 'COURT' | 'COMPLAINTS'>('MUTATIONS');

  // Selected mutation state
  const [selectedRequest, setSelectedRequest] = useState<TransferRequest | null>(
    transferRequests.length > 0 ? transferRequests[0] : null
  );

  // Form states for raising dispute
  const [disputePropId, setDisputePropId] = useState("");
  const [disputeCaseNo, setDisputeCaseNo] = useState("");
  const [disputeForum, setDisputeForum] = useState("District Revenue Court");
  const [disputePlaintiff, setDisputePlaintiff] = useState("");
  const [disputeDefendant, setDisputeDefendant] = useState("");
  const [disputeDesc, setDisputeDesc] = useState("");
  const [disputeSuccess, setDisputeSuccess] = useState(false);
  const [disputeError, setDisputeError] = useState("");

  // Officer remarks for mutation approval
  const [mutationRemarks, setMutationRemarks] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectionBox, setShowRejectionBox] = useState(false);
  const [actionError, setActionError] = useState("");

  // Officer complaint resolution state
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  const [complaintRemarks, setComplaintRemarks] = useState("");

  // Filter mutation requests pending processing
  const pendingRequests = transferRequests.filter(req => 
    req.status === 'PENDING_DOCUMENT_VERIFICATION' || 
    req.status === 'PENDING_OTP_ESIGN' || 
    req.status === 'PENDING_OFFICER_APPROVAL'
  );

  // Handle document verify
  const handleVerifyDoc = (reqId: string, status: boolean) => {
    onVerifyDocument(reqId, status);
    // update reference
    const updated = transferRequests.find(r => r.id === reqId);
    if (updated) setSelectedRequest(updated);
  };

  // Handle final consensus approval
  const handleFinalApproval = (reqId: string) => {
    setActionError("");
    const res = onApproveMutation(reqId, mutationRemarks || "Officially mutated and authorized by registrar.");
    if (res.success) {
      setMutationRemarks("");
      setSelectedRequest(null);
    } else {
      setActionError(res.error || "Approval failed.");
    }
  };

  // Handle reject
  const handleReject = (reqId: string) => {
    if (!rejectionReason.trim()) {
      setActionError("Please provide an official rejection reason.");
      return;
    }
    setActionError("");
    const res = onRejectMutation(reqId, rejectionReason);
    if (res.success) {
      setRejectionReason("");
      setShowRejectionBox(false);
      setSelectedRequest(null);
    } else {
      setActionError(res.error || "Rejection failed.");
    }
  };

  // Handle dispute raise
  const handleRaiseDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDisputeError("");
    setDisputeSuccess(false);

    if (!disputePropId) {
      setDisputeError("Please select a property holding ID.");
      return;
    }

    const res = onRaiseCourtDispute(
      disputePropId,
      disputeCaseNo,
      disputeForum,
      disputePlaintiff,
      disputeDefendant,
      disputeDesc
    );

    if (res.success) {
      setDisputeSuccess(true);
      setDisputePropId("");
      setDisputeCaseNo("");
      setDisputePlaintiff("");
      setDisputeDefendant("");
      setDisputeDesc("");
      setTimeout(() => setDisputeSuccess(false), 4000);
    } else {
      setDisputeError(res.error || "Failed to raise litigation stay.");
    }
  };

  // Handle complaint solve
  const handleResolveComplaintSubmit = (complaintId: string) => {
    if (!complaintRemarks.trim()) return;
    onResolveComplaint(complaintId, complaintRemarks);
    setComplaintRemarks("");
    setSelectedComplaintId(null);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Officer Header with Status Summary */}
      <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-xl font-serif font-bold text-[#F1F1F1] flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[#C5A059]" />
            Land Revenue Officer Command Node
          </h3>
          <p className="text-xs text-[#888888]">
            Government Node Registry Station: Uttar Pradesh & Bihar Sub-Divisions. Logged in: <strong className="text-white">{currentUser.fullName}</strong>.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-[#1C1C1E] rounded-xl border border-[#2A2A2A] p-1 text-xs font-semibold uppercase tracking-wider">
          <button
            onClick={() => setActiveTab('MUTATIONS')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
              activeTab === 'MUTATIONS' ? 'bg-[#C5A059] text-black font-extrabold' : 'text-[#888888] hover:text-white'
            }`}
          >
            Pending Mutations ({pendingRequests.length})
          </button>
          <button
            onClick={() => setActiveTab('COURT')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
              activeTab === 'COURT' ? 'bg-[#C5A059] text-black font-extrabold' : 'text-[#888888] hover:text-white'
            }`}
          >
            Court Litigation Stays ({courtLitigations.filter(l => l.status === 'ACTIVE').length})
          </button>
          <button
            onClick={() => setActiveTab('COMPLAINTS')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
              activeTab === 'COMPLAINTS' ? 'bg-[#C5A059] text-black font-extrabold' : 'text-[#888888] hover:text-white'
            }`}
          >
            Grievances ({complaints.filter(c => c.status === 'OPEN').length})
          </button>
        </div>
      </div>

      {/* MUTATION QUEUE CONTENT */}
      {activeTab === 'MUTATIONS' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Applications list */}
          <div className="md:col-span-5 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-4 max-h-[560px] overflow-y-auto space-y-2">
            <h4 className="text-[10px] font-mono font-bold text-[#666666] uppercase tracking-wider mb-2 px-1">
              Active Registrar Queue
            </h4>

            {pendingRequests.length === 0 ? (
              <div className="text-center py-12 text-[#666666] text-xs font-medium">
                ✓ Registrar queue is empty. No pending mutations requiring verification.
              </div>
            ) : (
              pendingRequests.map(req => (
                <button
                  key={req.id}
                  onClick={() => {
                    setSelectedRequest(req);
                    setActionError("");
                    setShowRejectionBox(false);
                  }}
                  className={`w-full cursor-pointer p-4 rounded-xl border text-left transition-all ${
                    selectedRequest?.id === req.id 
                      ? 'bg-[#1C1C1E] border-[#C5A059]' 
                      : 'bg-[#141415]/50 border-[#2A2A2A]/60 hover:border-[#888888]/30'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="font-serif font-bold text-xs text-white">Request {req.id}</h5>
                      <span className="text-[10px] text-[#888888] font-mono">Plot: {req.propertyId}</span>
                    </div>
                    <span className="text-[9px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded">
                      PENDING OFFICER
                    </span>
                  </div>

                  <div className="flex justify-between items-center mt-3 text-[10px] text-[#888888]">
                    <span>Buyer: <strong className="text-slate-300">{req.buyerName}</strong></span>
                    <span className="text-[#C5A059] font-bold">₹{req.salePrice.toLocaleString('en-IN')}</span>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Selected application verify control panel */}
          <div className="md:col-span-7 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-6 space-y-5">
            {selectedRequest ? (
              <>
                <div className="flex justify-between items-center border-b border-[#2A2A2A]/50 pb-3">
                  <div>
                    <span className="text-[9px] font-mono font-bold text-[#888888] uppercase block">CONSENSUS VERIFICATION</span>
                    <h4 className="text-base font-serif font-bold text-white">
                      Review Mutation Application {selectedRequest.id}
                    </h4>
                  </div>
                  <span className="text-[11px] font-mono text-[#888888]">{selectedRequest.timestamp}</span>
                </div>

                {actionError && (
                  <div className="p-3 bg-rose-500/10 text-rose-400 font-semibold rounded-lg text-xs border border-rose-500/20">
                    {actionError}
                  </div>
                )}

                {/* Transfer metadata summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono bg-[#1C1C1E] p-4 rounded-xl border border-[#2A2A2A]">
                  <div>
                    <span className="text-[#666666] text-[9px] block">PROPERTY ID</span>
                    <span className="text-white font-bold">{selectedRequest.propertyId}</span>
                  </div>
                  <div>
                    <span className="text-[#666666] text-[9px] block">SELLER NAME</span>
                    <span className="text-white font-semibold truncate block">{selectedRequest.sellerName}</span>
                  </div>
                  <div>
                    <span className="text-[#666666] text-[9px] block">BUYER NAME</span>
                    <span className="text-white font-semibold truncate block">{selectedRequest.buyerName}</span>
                  </div>
                  <div>
                    <span className="text-[#666666] text-[9px] block">SALE PRICE</span>
                    <span className="text-[#C5A059] font-bold">₹{selectedRequest.salePrice.toLocaleString()}</span>
                  </div>
                </div>

                {/* Three step validation process visual indicators */}
                <div className="space-y-4">
                  <h5 className="text-[10px] font-mono font-bold text-[#666666] uppercase tracking-wider">
                    Registry Verification checklist
                  </h5>

                  {/* Step 1: Document Verification */}
                  <div className="p-4 bg-[#1C1C1E] rounded-xl border border-[#2A2A2A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <FileText className="w-5 h-5 text-[#C5A059] shrink-0 mt-0.5" />
                      <div>
                        <h6 className="text-xs font-serif font-bold text-white">Step 1: Scanned Sale Deed Review</h6>
                        <p className="text-[10px] text-[#888888] leading-relaxed mt-0.5">
                          IPFS CID: <span className="font-mono text-slate-300">{selectedRequest.documentIpfsHash}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleVerifyDoc(selectedRequest.id, false)}
                        className={`px-3 py-1.5 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${
                          selectedRequest.status === 'REJECTED' 
                            ? 'bg-rose-600 text-white' 
                            : 'bg-[#141415] border border-[#2A2A2A] text-slate-400 hover:text-white'
                        }`}
                      >
                        Fail
                      </button>
                      <button
                        onClick={() => handleVerifyDoc(selectedRequest.id, true)}
                        className={`px-3 py-1.5 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${
                          selectedRequest.documentVerified 
                            ? 'bg-emerald-600 text-white' 
                            : 'bg-[#141415] border border-[#2A2A2A] text-slate-400 hover:text-white'
                        }`}
                      >
                        Verify PDF
                      </button>
                    </div>
                  </div>

                  {/* Step 2: Aadhaar eSign status */}
                  <div className="p-4 bg-[#1C1C1E] rounded-xl border border-[#2A2A2A] flex items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <ShieldCheck className="w-5 h-5 text-[#C5A059] shrink-0 mt-0.5" />
                      <div>
                        <h6 className="text-xs font-serif font-bold text-white">Step 2: UIDAI Cryptographic eSign Signature</h6>
                        <p className="text-[10px] text-[#888888] leading-relaxed mt-0.5">
                          Symmetric OTP signature status from linked UIDAI databases.
                        </p>
                      </div>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                      selectedRequest.isOtpVerified 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {selectedRequest.isOtpVerified ? 'ESIGNED' : 'PENDING SIGN'}
                    </span>
                  </div>

                  {/* Step 3: Authorization & Block mining */}
                  <div className="p-4 bg-[#1C1C1E] rounded-xl border border-[#2A2A2A] space-y-3">
                    <div className="flex items-start gap-2.5">
                      <Coins className="w-5 h-5 text-[#C5A059] shrink-0 mt-0.5" />
                      <div>
                        <h6 className="text-xs font-serif font-bold text-white">Step 3: State Stamp Duty Verification</h6>
                        <p className="text-[10px] text-[#888888] leading-relaxed mt-0.5">
                          Assessed Stamp Duty of <strong className="text-[#C5A059]">₹{selectedRequest.stampDuty.toLocaleString()}</strong> has been routed & validated inside the RBI Treasury ledger.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Final approval trigger */}
                {showRejectionBox ? (
                  <div className="bg-[#1C1C1E] p-4.5 rounded-xl border border-[#2A2A2A] space-y-3.5 animate-fade-in">
                    <label className="block text-xs font-semibold text-[#888888]">Supply Official Rejection Reason</label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Discrepancy in sale deed signature, or boundary coordinates..."
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="w-full text-xs bg-[#141415] border border-[#2A2A2A] rounded p-2 text-white focus:outline-none"
                    />
                    <div className="flex justify-end gap-2 text-[10px] uppercase font-bold tracking-wider">
                      <button
                        onClick={() => setShowRejectionBox(false)}
                        className="px-3 py-1.5 bg-[#141415] text-[#888888] rounded"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleReject(selectedRequest.id)}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded"
                      >
                        Confirm Rejection
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 pt-3 border-t border-[#2A2A2A]/50">
                    <input
                      type="text"
                      placeholder="Add final registrar consensus remarks (Optional)..."
                      value={mutationRemarks}
                      onChange={(e) => setMutationRemarks(e.target.value)}
                      className="w-full text-xs bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-white focus:outline-none"
                    />

                    <div className="grid grid-cols-2 gap-3 text-xs uppercase font-bold tracking-wider">
                      <button
                        onClick={() => setShowRejectionBox(true)}
                        className="py-3 border border-rose-500/20 text-rose-400 bg-rose-500/5 hover:bg-rose-500/15 rounded-xl transition-colors cursor-pointer"
                      >
                        Reject Mutation
                      </button>
                      <button
                        disabled={!selectedRequest.documentVerified || !selectedRequest.isOtpVerified}
                        onClick={() => handleFinalApproval(selectedRequest.id)}
                        className={`py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          selectedRequest.documentVerified && selectedRequest.isOtpVerified
                            ? 'bg-[#C5A059] text-black font-extrabold hover:bg-[#C5A059]/90'
                            : 'bg-[#1C1C1E] border border-[#2A2A2A] text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <CheckCircle className="w-4 h-4 stroke-[2.5]" />
                        Commit to Blockchain
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-24 text-[#666666] text-xs">
                Select a pending mutation request from the queue to execute validations.
              </div>
            )}
          </div>
        </div>
      )}

      {/* DISPUTE MANAGER CONTENT */}
      {activeTab === 'COURT' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Active dispute list */}
          <div className="md:col-span-5 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 space-y-4 max-h-[560px] overflow-y-auto">
            <h4 className="text-xs font-bold uppercase text-[#666666] tracking-wider font-mono">
              Active Civil Disputes / Stays ({courtLitigations.filter(l => l.status === 'ACTIVE').length})
            </h4>

            {courtLitigations.filter(l => l.status === 'ACTIVE').length === 0 ? (
              <p className="text-xs text-[#888888] italic">No active civil stay holds detected in database.</p>
            ) : (
              courtLitigations.filter(l => l.status === 'ACTIVE').map(lit => (
                <div key={lit.id} className="p-4 bg-[#1C1C1E] rounded-xl border border-rose-500/20 space-y-2.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono text-rose-400 font-bold">{lit.caseNo}</span>
                    <span className="bg-rose-500/10 text-rose-400 text-[9px] font-bold px-1.5 py-0.5 rounded border border-rose-500/20">STAY INJUNCTION</span>
                  </div>
                  <div>
                    <h5 className="font-serif font-bold text-white text-xs">Plot Khasra {lit.khasraNo}</h5>
                    <p className="text-[10px] text-[#888888] font-mono">Property: {lit.propertyId}</p>
                  </div>
                  <div className="text-[10px] text-slate-300 leading-relaxed font-mono">
                    <div>Plaintiff: {lit.plaintiff}</div>
                    <div>Defendant: {lit.defendant}</div>
                    <div className="text-[#888888] mt-1 border-t border-[#2A2A2A] pt-1.5 font-sans italic">&ldquo;{lit.description}&rdquo;</div>
                  </div>

                  <button
                    onClick={() => onResolveCourtDispute(lit.id)}
                    className="w-full text-center text-[10px] uppercase font-bold tracking-wider py-1.5 bg-emerald-600/15 border border-emerald-500/20 text-emerald-400 rounded hover:bg-emerald-600/25 transition-colors cursor-pointer"
                  >
                    Lift Stay Injunction
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Form to raise a new stay */}
          <div className="md:col-span-7 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-6 space-y-5">
            <div>
              <h4 className="text-sm font-serif font-bold text-white">
                Issue Sub-Divisional Civil Injunction Order (Stay Order)
              </h4>
              <p className="text-xs text-[#888888] mt-1 leading-relaxed">
                Legally block all land records, sale deed registrations, or smart mutation updates for a specific property plot by lodging an active civil litigation.
              </p>
            </div>

            {disputeSuccess && (
              <div className="p-3 bg-emerald-500/15 text-emerald-400 rounded-lg text-xs font-semibold border border-emerald-500/25">
                ✓ Stay injunction filed successfully! Property status updated to DISPUTED.
              </div>
            )}
            {disputeError && (
              <div className="p-3 bg-rose-500/15 text-rose-400 rounded-lg text-xs font-semibold border border-rose-500/25">
                {disputeError}
              </div>
            )}

            <form onSubmit={handleRaiseDisputeSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-[#888888] mb-1">Select Property Plot ID</label>
                  <select
                    value={disputePropId}
                    onChange={(e) => setDisputePropId(e.target.value)}
                    className="w-full bg-[#1C1C1E] border border-[#2A2A2A] rounded p-2.5 text-white"
                  >
                    <option value="">-- Choose land --</option>
                    {landRecords.filter(p => p.status === 'VERIFIED').map(p => (
                      <option key={p.id} value={p.id}>
                        {p.id} — Khasra {p.khasraNo} ({p.ownerName})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-[#888888] mb-1">Court Case Injunction No</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. STAY-114/2026"
                    value={disputeCaseNo}
                    onChange={(e) => setDisputeCaseNo(e.target.value)}
                    className="w-full bg-[#1C1C1E] border border-[#2A2A2A] rounded p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-[#888888] mb-1">Plaintiff Name (Challenger)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Harish Prasad Singh"
                    value={disputePlaintiff}
                    onChange={(e) => setDisputePlaintiff(e.target.value)}
                    className="w-full bg-[#1C1C1E] border border-[#2A2A2A] rounded p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-[#888888] mb-1">Defendant Name (Owner)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ram Narayan Singh"
                    value={disputeDefendant}
                    onChange={(e) => setDisputeDefendant(e.target.value)}
                    className="w-full bg-[#1C1C1E] border border-[#2A2A2A] rounded p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-[#888888] mb-1">Official Judicial Stay Order Summary</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe inheritance challenge, boundary overlapping facts, or illegal sale attempts..."
                  value={disputeDesc}
                  onChange={(e) => setDisputeDesc(e.target.value)}
                  className="w-full bg-[#1C1C1E] border border-[#2A2A2A] rounded p-2.5 text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Hammer className="w-4 h-4" />
                Issue Judicial Mutation Lock
              </button>
            </form>
          </div>
        </div>
      )}

      {/* COMPLAINTS MANAGEMENT CONTENT */}
      {activeTab === 'COMPLAINTS' && (
        <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl p-6 space-y-5">
          <h4 className="text-sm font-serif font-bold text-[#F1F1F1] border-b border-[#2A2A2A] pb-3">
            Review Citizen Grievance Ticketing Desk
          </h4>

          <div className="space-y-4">
            {complaints.filter(c => c.status === 'OPEN').length === 0 ? (
              <p className="text-xs text-[#888888] italic py-8 text-center">✓ Zero pending grievances registered. Citizen portal is currently quiet.</p>
            ) : (
              complaints.filter(c => c.status === 'OPEN').map(complaint => (
                <div key={complaint.id} className="p-4 bg-[#1C1C1E] rounded-xl border border-[#2A2A2A] space-y-3">
                  <div className="flex justify-between items-start text-xs font-mono">
                    <div>
                      <span className="text-[#C5A059] font-bold">{complaint.id}</span>
                      <span className="text-[#666666] ml-2">Logged: {complaint.timestamp}</span>
                    </div>
                    <span className="bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 text-[10px]">OPEN GRIVANCE</span>
                  </div>

                  <div>
                    <h5 className="font-semibold text-white text-xs">{complaint.category}</h5>
                    <p className="text-xs text-[#888888] mt-1 leading-relaxed">{complaint.description}</p>
                    <div className="text-[10px] text-slate-400 mt-2 font-mono flex items-center gap-4">
                      <span>Complainant: <strong>{complaint.complainantName}</strong></span>
                      {complaint.propertyId && <span>Related Plot: <strong>{complaint.propertyId}</strong></span>}
                    </div>
                  </div>

                  {selectedComplaintId === complaint.id ? (
                    <div className="bg-[#141415] p-4.5 rounded-xl border border-[#2A2A2A] space-y-3 animate-fade-in">
                      <label className="block text-[10px] text-[#888888] font-bold uppercase font-mono">Input circle inspector resolution remarks</label>
                      <textarea
                        rows={2}
                        placeholder="Resolution details, scheduled physical survey dates, or local panchayat mediation..."
                        value={complaintRemarks}
                        onChange={(e) => setComplaintRemarks(e.target.value)}
                        className="w-full text-xs bg-[#1C1C1E] border border-[#2A2A2A] rounded p-2 text-white focus:outline-none"
                      />
                      <div className="flex justify-end gap-2 text-[10px] uppercase font-bold">
                        <button
                          onClick={() => setSelectedComplaintId(null)}
                          className="px-3 py-1.5 bg-[#1C1C1E] text-[#888888] rounded"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleResolveComplaintSubmit(complaint.id)}
                          className="px-3 py-1.5 bg-emerald-600 text-white rounded"
                        >
                          Lodge Resolution
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedComplaintId(complaint.id);
                        setComplaintRemarks("");
                      }}
                      className="text-xs text-[#C5A059] hover:underline font-bold"
                    >
                      Resolve Grievance Ticket &rarr;
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
