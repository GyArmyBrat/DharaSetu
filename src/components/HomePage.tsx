import React from 'react';
import { 
  Building, 
  User, 
  Map, 
  ArrowRight, 
  ShieldAlert, 
  HelpCircle, 
  Clock, 
  FileText, 
  Globe, 
  AlertTriangle,
  Layers,
  Sparkles,
  CheckCircle2,
  XCircle,
  Database,
  Quote
} from 'lucide-react';

interface HomePageProps {
  onRoute: (tab: 'PORTAL' | 'OFFICER' | 'MAP' | 'LEDGER' | 'SANDBOX' | 'EXTENDED' | 'RULES' | 'AI_DESK') => void;
}

export default function HomePage({ onRoute }: HomePageProps) {
  const stats = [
    {
      value: "66%",
      label: "Civil Case Backlog",
      subtext: "of all civil cases in India are land disputes",
      badgeColor: "bg-red-500/10 text-red-400 border-red-500/20"
    },
    {
      value: "45%",
      label: "Deed Deficit",
      subtext: "of properties lack a clear title",
      badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/20"
    },
    {
      value: "48%",
      label: "Disputed Estates",
      subtext: "of properties are already in dispute",
      badgeColor: "bg-rose-500/10 text-rose-400 border-rose-500/20"
    },
    {
      value: "6.2 Cr",
      label: "Paper Backlog",
      subtext: "land documents nationally still pending digitisation",
      badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/20"
    },
    {
      value: "7 Years",
      label: "Dispute Resolution",
      subtext: "average dispute resolution time in revenue courts",
      badgeColor: "bg-slate-500/10 text-slate-400 border-slate-500/20"
    },
    {
      value: "133rd",
      label: "Global Registration Rank",
      subtext: "India's rank of 190 nations in property registration efficiency",
      badgeColor: "bg-orange-500/10 text-orange-400 border-orange-500/20"
    }
  ];

  const legacyVsDharaSetu = [
    {
      legacy: "Centralized, damage-prone records",
      dhara: "Tamper-evident decentralized ledger (Phase 3)"
    },
    {
      legacy: "Manual tampering, forged paperwork",
      dhara: "Cryptographic hash verification"
    },
    {
      legacy: "Weeks of bureaucratic title verification",
      dhara: "Instant QR-based verification (Phase 5)"
    },
    {
      legacy: "Middlemen control the process",
      dhara: "Rule-based automated transfer checks (Phase 6)"
    },
    {
      legacy: "Revenue, courts, and banks see different records",
      dhara: "One shared source of truth across roles"
    },
    {
      legacy: "No audit trail, disputes span years",
      dhara: "Full ownership history visible instantly"
    }
  ];

  return (
    <div className="space-y-12 pb-8 text-left max-w-5xl mx-auto">
      
      {/* SECTION 1: THE CRISIS (STAT GRID) */}
      <div className="space-y-6">
        <div className="text-center sm:text-left space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono bg-red-500/10 text-red-400 border border-red-500/20">
            <ShieldAlert className="w-3 h-3" />
            Section 1 — The Crisis
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-extrabold text-white tracking-tight">
            The Structural Land Records Emergency
          </h3>
          <p className="text-xs text-[#888888] max-w-2xl leading-relaxed">
            Legacy paper-based land registries operate under severe physical and administrative vulnerabilities, resulting in staggering judicial backlog and economic friction.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.map((stat, idx) => (
            <div 
              key={idx} 
              className="bg-[#141415] border border-[#232325] hover:border-slate-800 p-5 rounded-2xl flex flex-col justify-between space-y-4 transition-all"
            >
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono font-bold text-[#C5A059] uppercase tracking-wider block">
                  {stat.label}
                </span>
                <p className="text-[11px] text-[#888888] leading-relaxed">
                  {stat.subtext}
                </p>
              </div>
              <div className="flex items-baseline justify-between pt-2 border-t border-slate-900">
                <span className="text-3xl font-serif font-extrabold text-white tracking-tight">
                  {stat.value}
                </span>
                <span className="text-[8px] font-mono text-[#555] uppercase font-bold tracking-widest">
                  National Data Metrics
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: THE NATIONAL CONVERSATION */}
      <div className="bg-[#141415] border border-[#232325] rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none"></div>
        <div className="space-y-4 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Globe className="w-3 h-3" />
            Section 2 — The National Conversation
          </div>
          
          <div className="flex gap-4 items-start">
            <Quote className="w-8 h-8 text-[#C5A059]/40 shrink-0 mt-1" />
            <div className="space-y-2">
              <p className="text-xs sm:text-sm text-[#E5E5E5] font-serif italic leading-relaxed">
                In February 2026, Rajya Sabha MP Raghav Chadha raised India's land records crisis during a Union Budget session speech, describing the system as being in "utter chaos" and proposing a National Blockchain Property Register.
              </p>
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-[#888888]">
                <span className="text-[#C5A059] font-bold">— MP Raghav Chadha</span>
                <span>•</span>
                <span>Rajya Sabha, Budget Session</span>
                <span>•</span>
                <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300">February 9, 2026</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: LEGACY SYSTEM VS DHARASETU */}
      <div className="space-y-6">
        <div className="text-center sm:text-left space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Layers className="w-3 h-3" />
            Section 3 — Legacy System vs. DharaSetu
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-extrabold text-white tracking-tight">
            Decentralized Paradigm Shift
          </h3>
          <p className="text-xs text-[#888888] max-w-2xl leading-relaxed">
            A structural audit comparison between centralized, vulnerable databases and the DharaSetu multi-signature consensus architecture.
          </p>
        </div>

        <div className="border border-[#232325] rounded-2xl overflow-hidden divide-y divide-[#232325]">
          <div className="grid grid-cols-1 md:grid-cols-2 bg-[#101011] text-[10px] font-mono font-bold text-[#888888] uppercase tracking-wider divide-y md:divide-y-0 md:divide-x divide-[#232325]">
            <div className="px-5 py-3 flex items-center gap-2 text-red-400">
              <XCircle className="w-4 h-4 shrink-0" />
              Legacy Administrative System
            </div>
            <div className="px-5 py-3 flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              DharaSetu Consensus Ledger
            </div>
          </div>

          <div className="divide-y divide-slate-900 bg-[#141415]/50">
            {legacyVsDharaSetu.map((row, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-900 text-xs py-3.5 px-5">
                <div className="text-[#888888] pr-4 flex items-start gap-2 py-1 md:py-0">
                  <span className="text-red-500 font-extrabold shrink-0 font-mono">✗</span>
                  <span>{row.legacy}</span>
                </div>
                <div className="text-[#E5E5E5] md:pl-6 flex items-start gap-2 py-1 md:py-0 font-medium">
                  <span className="text-emerald-500 font-extrabold shrink-0 font-mono">✓</span>
                  <span>{row.dhara}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 4: CALL TO ACTION */}
      <div className="bg-gradient-to-br from-[#101011] to-[#141415] border border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#C5A059]/5 via-transparent to-transparent pointer-events-none"></div>
        
        <div className="max-w-xl mx-auto space-y-3 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3 h-3" />
            Section 4 — Call to Action
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-extrabold text-white tracking-tight">
            Secure Your Property Title Assets
          </h3>
          <p className="text-xs text-[#888888] leading-relaxed">
            Access secure consensus tools depending on your regulatory role. Begin verifying cadastral plots or apply for title mutations instantly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 max-w-4xl mx-auto relative z-10">
          <button
            onClick={() => onRoute('PORTAL')}
            className="flex items-center justify-between gap-2 p-4 bg-[#1C1C1E] border border-slate-800 hover:border-[#C5A059]/40 rounded-xl cursor-pointer text-left transition-all hover:-translate-y-0.5 group"
          >
            <div className="space-y-1">
              <span className="text-[9px] font-mono font-bold text-[#C5A059] uppercase block tracking-wider">Citizen Lounge</span>
              <span className="text-xs font-bold text-white block">Property Search</span>
            </div>
            <User className="w-5 h-5 text-slate-500 group-hover:text-[#C5A059] transition-all shrink-0" />
          </button>

          <button
            onClick={() => onRoute('OFFICER')}
            className="flex items-center justify-between gap-2 p-4 bg-[#1C1C1E] border border-slate-800 hover:border-[#C5A059]/40 rounded-xl cursor-pointer text-left transition-all hover:-translate-y-0.5 group"
          >
            <div className="space-y-1">
              <span className="text-[9px] font-mono font-bold text-[#C5A059] uppercase block tracking-wider">Revenue Authority</span>
              <span className="text-xs font-bold text-white block">Registrar Login</span>
            </div>
            <Building className="w-5 h-5 text-slate-500 group-hover:text-[#C5A059] transition-all shrink-0" />
          </button>

          <button
            onClick={() => onRoute('MAP')}
            className="flex items-center justify-between gap-2 p-4 bg-[#1C1C1E] border border-slate-800 hover:border-[#C5A059]/40 rounded-xl cursor-pointer text-left transition-all hover:-translate-y-0.5 group"
          >
            <div className="space-y-1">
              <span className="text-[9px] font-mono font-bold text-[#C5A059] uppercase block tracking-wider">Public Trust node</span>
              <span className="text-xs font-bold text-white block">Verify a Property</span>
            </div>
            <Map className="w-5 h-5 text-slate-500 group-hover:text-[#C5A059] transition-all shrink-0" />
          </button>

          <button
            onClick={() => onRoute('AI_DESK')}
            className="flex items-center justify-between gap-2 p-4 bg-gradient-to-br from-[#C5A059]/10 to-[#9E7C3F]/5 border border-[#C5A059]/30 hover:border-[#C5A059]/60 rounded-xl cursor-pointer text-left transition-all hover:-translate-y-0.5 group"
          >
            <div className="space-y-1">
              <span className="text-[9px] font-mono font-bold text-[#C5A059] uppercase block tracking-wider">Gemini Intelligent AI</span>
              <span className="text-xs font-bold text-white block">AI Analyst Desk</span>
            </div>
            <Sparkles className="w-5 h-5 text-[#C5A059] transition-all shrink-0" />
          </button>
        </div>
      </div>

    </div>
  );
}
