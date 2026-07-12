import React, { useState } from 'react';
import { 
  Building, 
  Search, 
  ShieldCheck, 
  ShieldAlert, 
  Coins, 
  Scale, 
  PlusCircle, 
  Hammer, 
  HelpCircle,
  TrendingUp,
  Award
} from 'lucide-react';
import { LandRecord, CourtLitigation } from '../types';
import { formatINR } from '../utils';

interface ExtendedRolesViewProps {
  landRecords: LandRecord[];
  courtLitigations: CourtLitigation[];
  role: 'BANK' | 'COURT';
  onRaiseCourtDispute: (
    propertyId: string,
    caseNo: string,
    forum: string,
    plaintiff: string,
    defendant: string,
    description: string
  ) => { success: boolean; error?: string };
  onResolveCourtDispute: (litigationId: string) => { success: boolean; error?: string };
}

export default function ExtendedRolesView({
  landRecords,
  courtLitigations,
  role,
  onRaiseCourtDispute,
  onResolveCourtDispute
}: ExtendedRolesViewProps) {
  // Bank search states
  const [bankSearchId, setBankSearchId] = useState("");
  const [bankProperty, setBankProperty] = useState<LandRecord | null>(null);
  const [hasSearchedBank, setHasSearchedBank] = useState(false);

  // Court states
  const [courtPropId, setCourtPropId] = useState("");
  const [courtCaseNo, setCourtCaseNo] = useState("");
  const [courtForum, setCourtForum] = useState("Varanasi District Magistrate Court");
  const [courtPlaintiff, setCourtPlaintiff] = useState("");
  const [courtDefendant, setCourtDefendant] = useState("");
  const [courtDesc, setCourtDesc] = useState("");
  const [courtSuccess, setCourtSuccess] = useState(false);
  const [courtError, setCourtError] = useState("");

  const handleBankSearch = () => {
    const matched = landRecords.find(p => p.id.toUpperCase() === bankSearchId.trim().toUpperCase());
    setBankProperty(matched || null);
    setHasSearchedBank(true);
  };

  const handleCourtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCourtError("");
    setCourtSuccess(false);

    if (!courtPropId) {
      setCourtError("Please select a target land parcel.");
      return;
    }

    const res = onRaiseCourtDispute(
      courtPropId,
      courtCaseNo,
      courtForum,
      courtPlaintiff,
      courtDefendant,
      courtDesc
    );

    if (res.success) {
      setCourtSuccess(true);
      setCourtPropId("");
      setCourtCaseNo("");
      setCourtPlaintiff("");
      setCourtDefendant("");
      setCourtDesc("");
      setTimeout(() => setCourtSuccess(false), 4000);
    } else {
      setCourtError(res.error || "Execution error raising stay.");
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Dynamic Banner based on Role */}
      <div className="bg-[#141415] border border-[#2A2A2A] p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-[#C5A059]/5 rounded-full blur-2xl pointer-events-none"></div>
        {role === 'BANK' ? (
          <div className="space-y-2">
            <span className="text-[10px] font-mono text-[#C5A059] border border-[#C5A059]/30 bg-[#C5A059]/10 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
              Bank Mortgage Verification Desk
            </span>
            <h3 className="text-xl font-serif font-bold text-[#F1F1F1] flex items-center gap-2">
              <Building className="w-5 h-5 text-[#C5A059]" />
              NABARD/SBI Crop Loan Underwriting
            </h3>
            <p className="text-xs text-[#888888] leading-relaxed max-w-2xl">
              Instant credit verification. Underwrite micro-finance agricultural loans by auditing live land holding titles, dispute history, and clean collateral valuation directly from state registry nodes.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <span className="text-[10px] font-mono text-rose-400 border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
              Judicial Magistrate Control Hub
            </span>
            <h3 className="text-xl font-serif font-bold text-[#F1F1F1] flex items-center gap-2">
              <Scale className="w-5 h-5 text-rose-400" />
              Sub-Divisional Revenue Injunction Court
            </h3>
            <p className="text-xs text-[#888888] leading-relaxed max-w-2xl">
              Direct judicial interface for Magistrates and Revenue Inspectors. File automated land stay decrees or lift injunction holds seamlessly to unlock mutations.
            </p>
          </div>
        )}
      </div>

      {/* BANK INTERFACE */}
      {role === 'BANK' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Search bar & calculator panel */}
          <div className="md:col-span-7 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 space-y-5">
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-[#666666] tracking-wider font-mono">
                Search Collateral Plot Credentials
              </h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. DS-UP-10021"
                  value={bankSearchId}
                  onChange={(e) => setBankSearchId(e.target.value)}
                  className="w-full text-xs font-mono bg-[#1C1C1E] border border-[#2A2A2A] rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                />
                <button
                  onClick={handleBankSearch}
                  className="px-4 py-2 bg-[#C5A059] hover:bg-[#C5A059]/90 text-black font-extrabold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                >
                  Audit Title
                </button>
              </div>
            </div>

            {hasSearchedBank && (
              <div className="space-y-5 animate-fade-in">
                {!bankProperty ? (
                  <div className="p-6 bg-rose-950/10 border border-rose-500/20 rounded-xl text-center text-xs text-rose-400">
                    No active property matches located for ID "{bankSearchId}".
                  </div>
                ) : (
                  <>
                    {/* Collateral status card */}
                    <div className={`p-5 rounded-xl border flex items-center justify-between gap-4 ${
                      bankProperty.status === 'VERIFIED'
                        ? 'bg-emerald-950/5 border-emerald-500/25 text-emerald-400'
                        : 'bg-rose-950/5 border-rose-500/25 text-rose-400'
                    }`}>
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono block">COLLATERAL ELIGIBILITY STATUS:</span>
                        <h5 className="font-serif font-extrabold text-base uppercase">
                          {bankProperty.status === 'VERIFIED' ? '✅ COLLATERAL ELIGIBLE (TITLE CLEAN)' : '⚠️ MORTGAGE RESTRICTED (DISPUTED)'}
                        </h5>
                        <p className="text-[11px] text-slate-300">
                          {bankProperty.status === 'VERIFIED' 
                            ? "No active judicial stays or pending mutations. Title is 100% verified clear." 
                            : "Title has an active judicial injunction. Mortgages cannot be written."}
                        </p>
                      </div>
                    </div>

                    {/* Collateral Loan Calculation Block */}
                    {bankProperty.status === 'VERIFIED' && (
                      <div className="bg-[#1C1C1E] p-5 rounded-xl border border-[#2A2A2A] space-y-4">
                        <h5 className="text-xs font-bold uppercase text-[#666666] tracking-wider font-mono flex items-center gap-1.5 border-b border-[#2A2A2A]/40 pb-2">
                          <Coins className="w-4 h-4 text-[#C5A059]" />
                          Collateral crop loan limit calculator
                        </h5>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
                          <div>
                            <span className="text-[#666666] text-[9px] block">SURVEY AREA</span>
                            <span className="text-white font-bold">{bankProperty.areaSqMtr.toLocaleString()} m²</span>
                          </div>
                          <div>
                            <span className="text-[#666666] text-[9px] block">REGIONAL FLOOR RATE</span>
                            <span className="text-white font-bold">₹1,500 / m²</span>
                          </div>
                          <div>
                            <span className="text-[#666666] text-[9px] block">ASSESSED VALUE</span>
                            <span className="text-[#C5A059] font-bold">
                              ₹{(bankProperty.areaSqMtr * 1500).toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div>
                            <span className="text-[#666666] text-[9px] block">MAX LTV RATIO (70%)</span>
                            <span className="text-emerald-400 font-extrabold">
                              ₹{(bankProperty.areaSqMtr * 1500 * 0.7).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>

                        <div className="p-3 bg-emerald-500/5 border border-emerald-500/25 rounded-lg flex justify-between items-center text-xs">
                          <div>
                            <strong className="text-emerald-400">NABARD Pre-Approved Credit Limit:</strong>
                            <p className="text-[10px] text-slate-400">Agricultural crop credit limit (KCC)</p>
                          </div>
                          <span className="text-base font-extrabold text-emerald-400">
                            {formatINR(bankProperty.areaSqMtr * 1500 * 0.7)}
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Quick Stats sidebar */}
          <div className="md:col-span-5 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 space-y-4 text-xs text-[#888888]">
            <h4 className="text-xs font-bold uppercase text-[#666666] tracking-wider font-mono">
              Credit Policy Guidelines
            </h4>
            <p className="leading-relaxed">
              Under RBI's decentralized rural credit guidelines, loans registered against land holdings must be cross-verified on the public block ledger. Clean titles with zero active litigation automatically qualify for direct 5-minute disbursement.
            </p>

            <div className="p-3 bg-[#1C1C1E] rounded-xl border border-[#2A2A2A] space-y-2 font-mono">
              <div className="flex justify-between">
                <span>Active disputes in circle:</span>
                <span className="text-rose-400 font-bold">14.2%</span>
              </div>
              <div className="flex justify-between">
                <span>Average mutation time:</span>
                <span className="text-emerald-400">Real-Time (Decentralized)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COURT MAGISTRATE INTERFACE */}
      {role === 'COURT' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Active Litigations */}
          <div className="md:col-span-5 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 space-y-4 max-h-[560px] overflow-y-auto">
            <h4 className="text-xs font-bold uppercase text-[#666666] tracking-wider font-mono">
              Active Circle Litigations ({courtLitigations.filter(l => l.status === 'ACTIVE').length})
            </h4>

            {courtLitigations.filter(l => l.status === 'ACTIVE').length === 0 ? (
              <p className="text-xs text-[#888888] italic">No active civil stays.</p>
            ) : (
              courtLitigations.filter(l => l.status === 'ACTIVE').map(lit => (
                <div key={lit.id} className="p-4 bg-[#1C1C1E] rounded-xl border border-rose-500/20 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono text-rose-400 font-bold">{lit.caseNo}</span>
                    <button
                      onClick={() => onResolveCourtDispute(lit.id)}
                      className="px-2 py-0.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-bold uppercase rounded text-[9px] border border-emerald-500/20 cursor-pointer"
                    >
                      Lift Stay
                    </button>
                  </div>
                  <h5 className="font-serif font-bold text-white text-xs">Plot Khasra {lit.khasraNo}</h5>
                  <p className="text-[10px] text-[#888888] font-mono leading-normal">
                    Plaintiff: {lit.plaintiff} vs Defendant: {lit.defendant}
                  </p>
                  <p className="text-[11px] text-slate-400 italic bg-[#141415] p-2 rounded border border-[#2A2A2A] mt-1">
                    &ldquo;{lit.description}&rdquo;
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Form to issue a new Stay Decree */}
          <div className="md:col-span-7 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 space-y-5">
            <div>
              <h4 className="text-sm font-serif font-bold text-white">
                Issue High-Court/SDM Civil Stay Order
              </h4>
              <p className="text-xs text-[#888888] mt-1 leading-relaxed">
                As a presiding District Magistrate or Sub-Divisional Officer, you have summary powers to issue and revoke stay injunctions, instantly locking or unlocking mutations.
              </p>
            </div>

            {courtSuccess && (
              <div className="p-3 bg-emerald-500/15 text-emerald-400 rounded text-xs font-semibold border border-emerald-500/25">
                ✓ Stay decree successfully committed to registry database! Property status set to DISPUTED.
              </div>
            )}
            {courtError && (
              <div className="p-3 bg-rose-500/15 text-rose-400 rounded text-xs font-semibold border border-rose-500/25">
                {courtError}
              </div>
            )}

            <form onSubmit={handleCourtSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-[#888888] mb-1">Target Land Plot ID</label>
                  <select
                    value={courtPropId}
                    onChange={(e) => setCourtPropId(e.target.value)}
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
                  <label className="block text-[10px] font-semibold text-[#888888] mb-1">Stay Case No</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CIV-STAY-8812/2026"
                    value={courtCaseNo}
                    onChange={(e) => setCourtCaseNo(e.target.value)}
                    className="w-full bg-[#1C1C1E] border border-[#2A2A2A] rounded p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-[#888888] mb-1">Plaintiff Name (Challenger)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Singh Yadav"
                    value={courtPlaintiff}
                    onChange={(e) => setCourtPlaintiff(e.target.value)}
                    className="w-full bg-[#1C1C1E] border border-[#2A2A2A] rounded p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-[#888888] mb-1">Defendant Name (Respondent)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Devendra Pratap Singh"
                    value={courtDefendant}
                    onChange={(e) => setCourtDefendant(e.target.value)}
                    className="w-full bg-[#1C1C1E] border border-[#2A2A2A] rounded p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-[#888888] mb-1">Judicial stay order reason & summary</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Summarize lawsuit particulars, boundaries in dispute, or partition contest reasons..."
                  value={courtDesc}
                  onChange={(e) => setCourtDesc(e.target.value)}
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
    </div>
  );
}
