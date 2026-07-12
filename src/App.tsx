import React, { useState } from 'react';
import { 
  Layers, 
  ShieldAlert, 
  HeartHandshake, 
  BookOpen, 
  Building, 
  Scale, 
  User, 
  HardDrive,
  Cpu, 
  Map, 
  Database,
  Lock,
  Globe,
  Settings,
  HelpCircle,
  Activity,
  RotateCcw,
  Home,
  Sparkles,
  LogIn,
  LogOut
} from 'lucide-react';

import { useDharaSetuState } from './hooks/useDharaSetuState';
import StateMetrics from './components/StateMetrics';
import CitizenPortal from './components/CitizenPortal';
import OfficerDashboard from './components/OfficerDashboard';
import ExtendedRolesView from './components/ExtendedRolesView';
import SmartContractSimulator from './components/SmartContractSimulator';
import MapComponent from './components/MapComponent';
import BlockchainLedger from './components/BlockchainLedger';
import PublicVerifier from './components/PublicVerifier';
import HomePage from './components/HomePage';
import AiAnalystDesk from './components/AiAnalystDesk';

export default function App() {
  const state = useDharaSetuState();
  const [activeTab, setActiveTab] = useState<'HOME' | 'PORTAL' | 'OFFICER' | 'MAP' | 'LEDGER' | 'SANDBOX' | 'EXTENDED' | 'RULES' | 'AI_DESK'>('HOME');
  const [selectedStateFilter, setSelectedStateFilter] = useState<string | null>(null);

  // Auto route state selects to Explorer map
  const handleStateSelect = (stateName: string) => {
    setSelectedStateFilter(stateName);
    setActiveTab('MAP');
  };

  const currentRole = state.currentUser.role;

  return (
    <div className="min-h-screen bg-[#09090B] text-[#E5E5E5] selection:bg-[#C5A059]/20 selection:text-[#C5A059] pb-12 font-sans text-left">
      {/* State Indian Flag Tricolor Accent Line */}
      <div className="h-1 bg-gradient-to-r from-orange-500 via-white to-green-600"></div>

      {/* Primary Top Header */}
      <header className="sticky top-0 z-50 bg-[#0F0F10]/95 backdrop-blur-md border-b border-[#1F1F21] shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-[#C5A059] to-[#9E7C3F] rounded-xl text-black shadow-lg flex items-center justify-center font-serif font-extrabold text-base tracking-wider select-none">
              DS
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif font-extrabold text-xl tracking-tight text-[#F1F1F1]">
                  DHARA<span className="text-[#C5A059]">SETU</span>
                </h1>
                <span className="text-[9px] font-mono bg-gradient-to-r from-[#C5A059]/10 to-[#9E7C3F]/10 text-[#C5A059] border border-[#C5A059]/30 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                  Consensus Node v1.4.2
                </span>
              </div>
              <p className="text-[10px] text-[#888888] font-mono tracking-wide uppercase">
                Decentralized State Title Ledger & Mutation Registry
              </p>
            </div>
          </div>

          {/* Quick Active Station Info & Firebase Auth Profile */}
          <div className="flex items-center gap-4">
            {state.firebaseUser ? (
              <div className="flex items-center gap-2.5 bg-[#141415] border border-[#222224] rounded-xl px-3 py-1.5">
                {state.firebaseUser.photoURL ? (
                  <img 
                    src={state.firebaseUser.photoURL} 
                    alt="User Profile" 
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full border border-[#C5A059]"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-[#C5A059] text-black flex items-center justify-center font-bold text-xs font-sans">
                    {state.firebaseUser.displayName?.charAt(0) || state.firebaseUser.email?.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="hidden sm:flex flex-col text-left font-mono text-[9px] leading-tight">
                  <span className="text-white font-bold max-w-[120px] truncate">{state.firebaseUser.displayName || 'Authorized User'}</span>
                  <span className="text-[#888888] max-w-[120px] truncate">{state.firebaseUser.email}</span>
                </div>
                <button
                  onClick={state.logoutUser}
                  title="Sign Out of Google Secure Session"
                  className="p-1 hover:bg-[#252528] rounded text-[#888888] hover:text-red-400 transition-all cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={state.loginWithGoogle}
                className="flex items-center gap-2 px-3.5 py-1.5 bg-[#141415] hover:bg-[#1C1C1E] border border-[#2A2A2A] hover:border-[#C5A059] text-xs font-mono font-bold text-[#E5E5E5] hover:text-white rounded-xl transition-all shadow-md cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Sign In with Google</span>
              </button>
            )}

            <div className="hidden md:flex flex-col text-right font-mono text-[10px] text-[#666666] leading-relaxed">
              <span>LEDGER STATION</span>
              <span className="text-[#C5A059] font-bold flex items-center gap-1 justify-end">
                <span className="w-1.5 h-1.5 bg-[#10B981] rounded-full animate-ping"></span>
                ● JURISDICTION_NET_ONLINE
              </span>
            </div>

            <button
              onClick={state.resetDatabase}
              title="Reset Simulated State Node database to defaults"
              className="p-2 bg-[#141415] hover:bg-[#1C1C1E] rounded-xl border border-[#2A2A2A] text-[#888888] hover:text-white transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        
        {/* LANDING STATS HERO CARD & PERSPECTIVE SELECTOR */}
        <div className="bg-[#101011] border border-[#1E1E20] rounded-3xl p-6 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-[#C5A059]/5 to-transparent rounded-full blur-3xl pointer-events-none"></div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Mission Statement */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#C5A059]" />
                <span className="text-[10px] font-mono font-bold text-[#C5A059] uppercase tracking-widest">
                  National Digital India Land Reform Program
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-serif font-extrabold text-white tracking-tight leading-tight">
                Cryptographic Governance for Indian Land Records
              </h2>
              <p className="text-xs text-[#888888] leading-relaxed">
                Empowering Uttar Pradesh, Bihar, Jharkhand, MP, Rajasthan, and Chhattisgarh. Resolving multi-point fraud, border shift encroaching, double-registry, and long court pendency through automated consensus mutation.
              </p>
            </div>

            {/* Sandbox Role Switcher Controller (Highly Interactive!) */}
            <div className="lg:col-span-6 bg-[#141415] border border-[#252528] rounded-2xl p-4 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-[#2A2A2A]/40">
                <span className="text-[10px] font-mono font-extrabold text-[#888888] uppercase tracking-wider flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  Live Sandbox Persona Controller
                </span>
                <span className="text-[9px] font-mono bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 font-bold">
                  ACTIVE: {state.currentUser.role}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-semibold">
                <button
                  onClick={() => {
                    state.switchUserRole('CITIZEN');
                    setActiveTab('PORTAL');
                  }}
                  className={`py-2 rounded-xl border transition-all cursor-pointer text-center ${
                    currentRole === 'CITIZEN' 
                      ? 'bg-[#C5A059] text-black border-[#C5A059] font-extrabold' 
                      : 'bg-[#0F0F10] border-[#2A2A2A] text-[#888888] hover:text-white'
                  }`}
                >
                  Citizen
                </button>
                <button
                  onClick={() => {
                    state.switchUserRole('OFFICER');
                    setActiveTab('OFFICER');
                  }}
                  className={`py-2 rounded-xl border transition-all cursor-pointer text-center ${
                    currentRole === 'OFFICER' 
                      ? 'bg-[#C5A059] text-black border-[#C5A059] font-extrabold' 
                      : 'bg-[#0F0F10] border-[#2A2A2A] text-[#888888] hover:text-white'
                  }`}
                >
                  Registrar
                </button>
                <button
                  onClick={() => {
                    state.switchUserRole('BANK');
                    setActiveTab('EXTENDED');
                  }}
                  className={`py-2 rounded-xl border transition-all cursor-pointer text-center ${
                    currentRole === 'BANK' 
                      ? 'bg-[#C5A059] text-black border-[#C5A059] font-extrabold' 
                      : 'bg-[#0F0F10] border-[#2A2A2A] text-[#888888] hover:text-white'
                  }`}
                >
                  SBI Bank
                </button>
                <button
                  onClick={() => {
                    state.switchUserRole('COURT');
                    setActiveTab('EXTENDED');
                  }}
                  className={`py-2 rounded-xl border transition-all cursor-pointer text-center ${
                    currentRole === 'COURT' 
                      ? 'bg-[#C5A059] text-black border-[#C5A059] font-extrabold' 
                      : 'bg-[#0F0F10] border-[#2A2A2A] text-[#888888] hover:text-white'
                  }`}
                >
                  SDM Court
                </button>
              </div>

              <div className="text-[10px] text-[#888888] font-mono leading-relaxed pt-1 flex items-center justify-between">
                <span>Identity: <strong className="text-slate-300">{state.currentUser.fullName}</strong></span>
                <span>UIDAI Aadhaar: <strong className="text-slate-300">{state.currentUser.aadhaarNumber}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* STATE LEDGER SELECTOR GRID (StateMetrics) */}
        <StateMetrics selectedState={selectedStateFilter} onSelectState={handleStateSelect} />

        {/* PERSISTENT PORTAL TABS NAVIGATION */}
        <div className="border-b border-[#1E1E20] flex overflow-x-auto gap-4 scrollbar-none">
          <button
            onClick={() => setActiveTab('HOME')}
            className={`pb-3 px-2 border-b-2 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer whitespace-nowrap transition-all ${
              activeTab === 'HOME'
                ? 'border-[#C5A059] text-white'
                : 'border-transparent text-[#888888] hover:text-white'
            }`}
          >
            <Home className="w-4 h-4 text-[#C5A059]" />
            The Crisis & Movement
          </button>

          <button
            onClick={() => setActiveTab('PORTAL')}
            className={`pb-3 px-2 border-b-2 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer whitespace-nowrap transition-all ${
              activeTab === 'PORTAL'
                ? 'border-[#C5A059] text-white'
                : 'border-transparent text-[#888888] hover:text-white'
            }`}
          >
            <User className="w-4 h-4 text-[#C5A059]" />
            Citizen Registry Lounge
          </button>

          <button
            onClick={() => setActiveTab('OFFICER')}
            className={`pb-3 px-2 border-b-2 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer whitespace-nowrap transition-all ${
              activeTab === 'OFFICER'
                ? 'border-[#C5A059] text-white'
                : 'border-transparent text-[#888888] hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4 text-[#C5A059]" />
            Registrar Command Panel
          </button>

          <button
            onClick={() => setActiveTab('MAP')}
            className={`pb-3 px-2 border-b-2 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer whitespace-nowrap transition-all ${
              activeTab === 'MAP'
                ? 'border-[#C5A059] text-white'
                : 'border-transparent text-[#888888] hover:text-white'
            }`}
          >
            <Map className="w-4 h-4 text-[#C5A059]" />
            Bhu-Naksha GIS Cadastral Map
          </button>

          <button
            onClick={() => setActiveTab('LEDGER')}
            className={`pb-3 px-2 border-b-2 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer whitespace-nowrap transition-all ${
              activeTab === 'LEDGER'
                ? 'border-[#C5A059] text-white'
                : 'border-transparent text-[#888888] hover:text-white'
            }`}
          >
            <Database className="w-4 h-4 text-[#C5A059]" />
            Block Ledger Auditor & Sandbox
          </button>

          <button
            onClick={() => setActiveTab('SANDBOX')}
            className={`pb-3 px-2 border-b-2 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer whitespace-nowrap transition-all ${
              activeTab === 'SANDBOX'
                ? 'border-[#C5A059] text-white'
                : 'border-transparent text-[#888888] hover:text-white'
            }`}
          >
            <Cpu className="w-4 h-4 text-[#C5A059]" />
            Smart Contract Simulator
          </button>

          {/* Extended roles only appear when appropriate role chosen or can be accessed directly */}
          <button
            onClick={() => setActiveTab('EXTENDED')}
            className={`pb-3 px-2 border-b-2 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer whitespace-nowrap transition-all ${
              activeTab === 'EXTENDED'
                ? 'border-[#C5A059] text-white'
                : 'border-transparent text-[#888888] hover:text-white'
            }`}
          >
            <Building className="w-4 h-4 text-[#C5A059]" />
            Extended Agencies (Bank/SDM)
          </button>

          <button
            onClick={() => setActiveTab('AI_DESK')}
            className={`pb-3 px-2 border-b-2 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer whitespace-nowrap transition-all ${
              activeTab === 'AI_DESK'
                ? 'border-[#C5A059] text-white'
                : 'border-transparent text-[#888888] hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#C5A059]" />
            AI Land Analyst Desk
          </button>

          <button
            onClick={() => setActiveTab('RULES')}
            className={`pb-3 px-2 border-b-2 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer whitespace-nowrap transition-all ${
              activeTab === 'RULES'
                ? 'border-[#C5A059] text-white'
                : 'border-transparent text-[#888888] hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#C5A059]" />
            State Consensus Laws
          </button>
        </div>

        {/* ACTIVE TAB DISPLAY STAGE */}
        <div className="space-y-6 animate-fade-in">

          {/* HOME PAGE */}
          {activeTab === 'HOME' && (
            <HomePage onRoute={(tab) => setActiveTab(tab)} />
          )}

          {/* CITIZEN PORTAL */}
          {activeTab === 'PORTAL' && (
            <CitizenPortal
              landRecords={state.landRecords}
              ledgerBlocks={state.ledgerBlocks}
              transferRequests={state.transferRequests}
              lockerDocuments={state.lockerDocuments}
              complaints={state.complaints}
              currentUser={state.currentUser}
              onSubmitTransfer={state.submitTransferRequest}
              onVerifyEsignOtp={state.verifyEsignOtp}
              onSubmitComplaint={state.submitComplaint}
              onViewPropertyVerify={(pid, hash) => {
                setActiveTab('MAP');
              }}
            />
          )}

          {/* REGISTRAR DASHBOARD */}
          {activeTab === 'OFFICER' && (
            <OfficerDashboard
              transferRequests={state.transferRequests}
              landRecords={state.landRecords}
              courtLitigations={state.courtLitigations}
              complaints={state.complaints}
              currentUser={state.currentUser}
              onVerifyDocument={state.verifyDocument}
              onApproveMutation={state.approveMutation}
              onRejectMutation={state.rejectMutation}
              onRaiseCourtDispute={state.raiseCourtDispute}
              onResolveCourtDispute={state.resolveCourtDispute}
              onResolveComplaint={state.resolveComplaint}
            />
          )}

          {/* BHU-NAKSHA GIS MAP */}
          {activeTab === 'MAP' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-8 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5 min-h-[480px]">
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2A2A2A]/40">
                  <div>
                    <h3 className="text-base font-serif font-bold text-white">Bhu-Naksha Cadastral Survey Mapping</h3>
                    <p className="text-xs text-[#888888]">Live GIS Coordinates on open-street map tiles. Select polygons to inspect credentials.</p>
                  </div>
                  {selectedStateFilter && (
                    <button
                      onClick={() => setSelectedStateFilter(null)}
                      className="px-2.5 py-1 text-[10px] font-mono text-amber-500 bg-amber-500/5 hover:bg-amber-500/10 rounded-lg border border-amber-500/20 cursor-pointer"
                    >
                      Clear Filter ({selectedStateFilter})
                    </button>
                  )}
                </div>

                <MapComponent 
                  properties={selectedStateFilter ? state.landRecords.filter(p => p.state === selectedStateFilter) : state.landRecords} 
                  selectedProperty={null}
                />
              </div>

              <div className="md:col-span-4 bg-[#141415] border border-[#2A2A2A] rounded-2xl p-5">
                <PublicVerifier 
                  landRecords={state.landRecords} 
                  ledgerBlocks={state.ledgerBlocks} 
                />
              </div>
            </div>
          )}

          {/* LEDGER AUDITOR & TAMPERING DEMONSTRATION */}
          {activeTab === 'LEDGER' && (
            <div className="space-y-6">
              <BlockchainLedger
                ledgerBlocks={state.ledgerBlocks}
                landRecords={state.landRecords}
                transferRequests={state.transferRequests}
                onTamperBlock={state.tamperPastBlock}
                onResetDatabase={state.resetDatabase}
                checkChainIntegrity={state.checkChainIntegrity}
                role={state.currentUser.role}
              />
              <PublicVerifier 
                landRecords={state.landRecords} 
                ledgerBlocks={state.ledgerBlocks} 
              />
            </div>
          )}

          {/* SMART CONTRACT PLAYGROUND SIMULATOR */}
          {activeTab === 'SANDBOX' && (
            <SmartContractSimulator
              landRecords={state.landRecords}
              ledgerBlocks={state.ledgerBlocks}
              onSubmitTransfer={state.submitTransferRequest}
              onVerifyDocument={state.verifyDocument}
              onVerifyEsignOtp={state.verifyEsignOtp}
              onApproveMutation={state.approveMutation}
            />
          )}

          {/* BANK AND COURT AGENCIES */}
          {activeTab === 'EXTENDED' && (
            <ExtendedRolesView
              landRecords={state.landRecords}
              courtLitigations={state.courtLitigations}
              role={currentRole === 'COURT' ? 'COURT' : 'BANK'} // dynamic binding depending on sandbox selection
              onRaiseCourtDispute={state.raiseCourtDispute}
              onResolveCourtDispute={state.resolveCourtDispute}
            />
          )}

          {/* STATE LAWS */}
          {activeTab === 'RULES' && (
            <div className="bg-[#141415] border border-[#2A2A2A] rounded-2xl p-6 shadow-xl max-w-4xl mx-auto space-y-6 text-left">
              <h3 className="text-xl font-serif font-extrabold text-[#F1F1F1] border-b border-[#2A2A2A] pb-3">
                DharaSetu Cryptographic Land Regulations (National Consensus Rulebook)
              </h3>
              <p className="text-xs text-[#888888] leading-relaxed">
                Traditional land registries suffer from structural database vulnerabilities, localized document spoofing, and lack automatic litigation screening. DharaSetu resolves this by establishing standard consensus regulations:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#1C1C1E] rounded-xl border border-[#2A2A2A] space-y-2">
                  <h4 className="text-xs font-serif font-bold text-white flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-[#C5A059]" />
                    1. Automated Dispute Locking Rule
                  </h4>
                  <p className="text-[11px] text-[#888888] leading-relaxed">
                    Whenever a partition, inheritance, or boundary contest suit is filed inside any Revenue Court, the system instantly flag-locks the Khasra ID. Any transfer smart contract executing on a locked Khasra fails at compilation, entirely preventing illegal double-sales.
                  </p>
                </div>

                <div className="p-4 bg-[#1C1C1E] rounded-xl border border-[#2A2A2A] space-y-2">
                  <h4 className="text-xs font-serif font-bold text-white flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-[#C5A059]" />
                    2. Mutative Hash Continuity Rule
                  </h4>
                  <p className="text-[11px] text-[#888888] leading-relaxed">
                    Every mutated title block permanently hashes the owner Aadhaar signature, property dimensions, sale price, and the preceding transaction ID. The entire custody trail (Varan-shavali) is fully trace-auditable back to initial survey records.
                  </p>
                </div>

                <div className="p-4 bg-[#1C1C1E] rounded-xl border border-[#2A2A2A] space-y-2">
                  <h4 className="text-xs font-serif font-bold text-white flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#C5A059]" />
                    3. Triple-Consensus Validation
                  </h4>
                  <p className="text-[11px] text-[#888888] leading-relaxed">
                    A mutation request cannot bypass the queue. It requires: (a) Visual verification of registered deed PDF by Circle Inspector, (b) Multi-party cryptographic Aadhaar OTP eSign, and (c) Final block mining auth by Circle Officer registrar.
                  </p>
                </div>

                <div className="p-4 bg-[#1C1C1E] rounded-xl border border-[#2A2A2A] space-y-2">
                  <h4 className="text-xs font-serif font-bold text-white flex items-center gap-1.5">
                    <Building className="w-4 h-4 text-[#C5A059]" />
                    4. Direct Micro-Finance Collateral Rule
                  </h4>
                  <p className="text-[11px] text-[#888888] leading-relaxed">
                    By making land registry status accessible through secure API hooks to accredited banks, crop credit (KCC) loans can be approved, calculated, and disbursed in under 5 minutes without physical revenue inspector visits.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* AI LAND INTELLIGENCE DESK */}
          {activeTab === 'AI_DESK' && (
            <AiAnalystDesk state={state} />
          )}
        </div>
      </main>
    </div>
  );
}
