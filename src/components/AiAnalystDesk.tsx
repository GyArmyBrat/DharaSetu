import React, { useState } from 'react';
import { 
  Sparkles, 
  Search, 
  Cpu, 
  Clock, 
  ShieldAlert, 
  CheckCircle, 
  AlertTriangle, 
  Play, 
  Send,
  RefreshCw,
  HelpCircle,
  Info
} from 'lucide-react';
import { DharaSetuState } from '../hooks/useDharaSetuState';

interface AiAnalystDeskProps {
  state: DharaSetuState;
}

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isFast?: boolean;
  isGrounded?: boolean;
  groundingSources?: Array<{ title: string; uri: string }>;
}

export default function AiAnalystDesk({ state }: AiAnalystDeskProps) {
  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: "Namaste! I am the **DharaSetu AI Land Intelligence Analyst**. I can help you verify deeds, draft mutation remarks, search real-time revenue laws, and perform audit checks on registered Khasra records. How can I assist you today?",
      isFast: false
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [chatMode, setChatMode] = useState<'standard' | 'grounded' | 'fast'>('grounded');
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Auditor state
  const [selectedPropertyId, setSelectedPropertyId] = useState(state.landRecords[0]?.id || '');
  const [deedText, setDeedText] = useState(
    `SALE DEED OF AGRICULTURAL LAND\n\n` +
    `This Deed of Sale is executed on 11th July 2026.\n` +
    `SELLER: Rajesh Kumar Yadav (Aadhaar: 453289012435)\n` +
    `BUYER: Amit Kumar Sharma (Aadhaar: 882233445566)\n` +
    `PROPERTY DETAILS: Khasra plot DS-UP-12401, Area: 1250 Sq Mtr, Village: Kurauni, Lucknow, Uttar Pradesh.\n` +
    `CONSIDERATION AMOUNT: Rs. 14,50,000/-\n` +
    `STAMP DUTY PAID: Rs. 1,01,500/- (7% of Sale Value)\n\n` +
    `The Seller hereby transfers complete rights, title, and ownership of the Khasra plot to the Buyer.`
  );
  const [auditResult, setAuditResult] = useState<string | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);

  // Handle chat submission
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isChatLoading) return;

    const userText = inputMessage;
    setInputMessage('');
    
    const newUserMessage: ChatMessage = {
      role: 'user',
      text: userText
    };

    setMessages(prev => [...prev, newUserMessage]);
    setIsChatLoading(true);

    try {
      // Format chat history
      const history = messages.slice(1).map(msg => ({
        role: msg.role,
        text: msg.text
      }));

      let responseText = '';
      let groundingSources: Array<{ title: string; uri: string }> = [];

      if (chatMode === 'grounded') {
        // Call Grounded Chat (gemini-3.5-flash with Search Grounding)
        const res = await fetch('/api/gemini/grounded-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: userText, history })
        });
        const data = await res.json();
        responseText = data.text;
        
        // Extract Google Search citations
        if (data.groundingMetadata?.groundingChunks) {
          groundingSources = data.groundingMetadata.groundingChunks
            .map((chunk: any) => ({
              title: chunk.web?.title || 'Web Search Result',
              uri: chunk.web?.uri || ''
            }))
            .filter((source: any) => source.uri);
        }
      } else if (chatMode === 'fast') {
        // Call Low-Latency Chat (gemini-3.1-flash-lite)
        const res = await fetch('/api/gemini/fast-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: userText, history })
        });
        const data = await res.json();
        responseText = data.text;
      } else {
        // Standard (pro or general fallback)
        const res = await fetch('/api/gemini/fast-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: userText, history })
        });
        const data = await res.json();
        responseText = data.text;
      }

      setMessages(prev => [...prev, {
        role: 'model',
        text: responseText,
        isFast: chatMode === 'fast',
        isGrounded: chatMode === 'grounded',
        groundingSources: groundingSources.length > 0 ? groundingSources : undefined
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'model',
        text: "🔴 Error communicating with the AI server. Please make sure your Gemini API Key is configured in the Secrets panel."
      }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Run Document Auditor Check (gemini-3.1-pro-preview)
  const handleRunAudit = async () => {
    setIsAuditing(true);
    setAuditResult(null);

    const prop = state.landRecords.find(p => p.id === selectedPropertyId);

    try {
      const res = await fetch('/api/gemini/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentText: deedText,
          propertyDetails: prop
        })
      });

      const data = await res.json();
      setAuditResult(data.text);
    } catch (err) {
      console.error(err);
      setAuditResult("🔴 Document auditing failed. Check if server-side Gemini pro preview has been provisioned successfully.");
    } finally {
      setIsAuditing(false);
    }
  };

  // Quick fill template for selected property
  const handlePropertyChange = (propertyId: string) => {
    setSelectedPropertyId(propertyId);
    const prop = state.landRecords.find(p => p.id === propertyId);
    if (prop) {
      setDeedText(
        `SALE DEED OF AGRICULTURAL LAND\n\n` +
        `This Deed of Sale is executed on 11th July 2026.\n` +
        `SELLER: ${prop.ownerName} (Aadhaar: ${prop.ownerAadhaar})\n` +
        `BUYER: Amit Kumar Sharma (Aadhaar: 882233445566)\n` +
        `PROPERTY DETAILS: Khasra plot ${prop.khasraNo}, Area: ${prop.areaSqMtr} Sq Mtr, Village: ${prop.village}, ${prop.district}, ${prop.state}.\n` +
        `CONSIDERATION AMOUNT: Rs. 14,50,000/-\n` +
        `STAMP DUTY PAID: Rs. 1,01,500/- (7% of Sale Value)\n\n` +
        `The Seller hereby transfers complete rights, title, and ownership of the Khasra plot to the Buyer.`
      );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="ai-intelligence-desk">
      {/* LEFT COLUMN: DOCUMENT AUDITOR SANDBOX (gemini-3.1-pro-preview) */}
      <div className="lg:col-span-5 bg-[#0F0F11] border border-[#1E1E20] rounded-2xl p-5 space-y-4 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1E1E20]">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#C5A059]" />
              <h3 className="font-serif font-bold text-base text-white">Cryptographic Deed Auditor</h3>
            </div>
            <span className="text-[9px] font-mono bg-[#C5A059]/10 text-[#C5A059] px-2 py-0.5 rounded border border-[#C5A059]/20 font-bold uppercase">
              gemini-3.1-pro-preview
            </span>
          </div>

          <p className="text-[11px] text-[#888888] leading-relaxed">
            Compare any submitted physical land transfer deed document with current registry logs. Performs instant ownership match, area survey validation, and automated stamp duty calculations.
          </p>

          <div className="space-y-3">
            {/* Property Selector */}
            <div className="space-y-1 text-left">
              <label className="text-[10px] font-mono font-bold text-[#888888] uppercase tracking-wider block">
                Target Registry Plot (Khasra)
              </label>
              <select
                value={selectedPropertyId}
                onChange={(e) => handlePropertyChange(e.target.value)}
                className="w-full bg-[#141416] border border-[#262629] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#C5A059]"
              >
                {state.landRecords.map((prop) => (
                  <option key={prop.id} value={prop.id}>
                    Khasra {prop.khasraNo} — {prop.ownerName} ({prop.village})
                  </option>
                ))}
              </select>
            </div>

            {/* Deed Text Editor */}
            <div className="space-y-1 text-left">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-mono font-bold text-[#888888] uppercase tracking-wider block">
                  Sale Deed Document Raw Text
                </label>
                <span className="text-[9px] text-[#666666] font-mono">Editable</span>
              </div>
              <textarea
                value={deedText}
                onChange={(e) => setDeedText(e.target.value)}
                rows={10}
                className="w-full bg-[#141416] border border-[#262629] rounded-xl p-3 text-[11px] font-mono text-[#D4D4D4] leading-relaxed focus:outline-none focus:border-[#C5A059] resize-none"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#1E1E20] space-y-3">
          <button
            onClick={handleRunAudit}
            disabled={isAuditing}
            className="w-full py-2.5 bg-gradient-to-r from-[#C5A059] to-[#9E7C3F] hover:from-[#d1ac64] hover:to-[#aa8848] text-black font-serif font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            {isAuditing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-black" />
                Executing Neural Audit Checks...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current text-black" />
                Run Intelligence Audit
              </>
            )}
          </button>

          {/* Audit Results Render */}
          {auditResult && (
            <div className="bg-[#141416] border border-[#2A2A2D] rounded-xl p-4 text-left max-h-72 overflow-y-auto space-y-2.5 text-[11px] leading-relaxed">
              <div className="flex items-center gap-1.5 pb-2 border-b border-[#252528]">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="font-mono font-bold text-white uppercase tracking-wider text-[10px]">
                  Audit Verification Complete
                </span>
              </div>
              <div className="text-[#BFBFBF] whitespace-pre-line font-mono text-[10px] space-y-1.5">
                {auditResult}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: INTELLIGENT SEARCH GROUNDED CHAT BOT */}
      <div className="lg:col-span-7 bg-[#0F0F11] border border-[#1E1E20] rounded-2xl p-5 flex flex-col justify-between min-h-[580px]">
        {/* Header with Mode Options */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E1E20]">
            <div className="flex items-center gap-2 text-left">
              <Sparkles className="w-5 h-5 text-[#C5A059]" />
              <div>
                <h3 className="font-serif font-bold text-base text-white leading-tight">Land Laws & Dispute Copilot</h3>
                <p className="text-[10px] text-[#666666] font-mono uppercase tracking-tight">Consensus Neural Assistant</p>
              </div>
            </div>

            {/* Mode Selectors */}
            <div className="flex items-center bg-[#141416] border border-[#252528] rounded-xl p-1 gap-1 text-[10px] font-mono">
              <button
                onClick={() => setChatMode('grounded')}
                className={`px-2 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 font-bold ${
                  chatMode === 'grounded' 
                    ? 'bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/20' 
                    : 'text-[#888888] hover:text-white border border-transparent'
                }`}
                title="Grounds queries using Google Search to return up to date and accurate revenue laws."
              >
                <Search className="w-3 h-3 text-[#C5A059]" />
                Search Grounded
              </button>

              <button
                onClick={() => setChatMode('fast')}
                className={`px-2 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 font-bold ${
                  chatMode === 'fast' 
                    ? 'bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20' 
                    : 'text-[#888888] hover:text-white border border-transparent'
                }`}
                title="Ultra fast response time using optimized model gemini-3.1-flash-lite."
              >
                <Clock className="w-3 h-3 text-[#10B981]" />
                Fast Mode
              </button>
            </div>
          </div>

          {/* Chat Messages Log */}
          <div className="space-y-4 h-[380px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-[#252528]">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex flex-col gap-1 text-left ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1">
                  <span className="text-[9px] font-mono uppercase text-[#666666]">
                    {msg.role === 'user' ? 'You' : 'DharaSetu Analyst'}
                  </span>
                  {msg.isGrounded && (
                    <span className="text-[8px] font-mono text-[#C5A059] bg-[#C5A059]/5 px-1 rounded uppercase font-bold">
                      Grounded
                    </span>
                  )}
                  {msg.isFast && (
                    <span className="text-[8px] font-mono text-green-500 bg-green-500/5 px-1 rounded uppercase font-bold">
                      Lite (Low-Latency)
                    </span>
                  )}
                </div>

                <div 
                  className={`px-4 py-2.5 rounded-2xl max-w-[90%] text-xs leading-relaxed text-left whitespace-pre-wrap ${
                    msg.role === 'user' 
                      ? 'bg-[#C5A059] text-black font-semibold' 
                      : 'bg-[#141416] border border-[#252528] text-slate-200'
                  }`}
                >
                  {msg.text}

                  {/* Sources Grounding info rendering */}
                  {msg.groundingSources && (
                    <div className="mt-3 pt-2.5 border-t border-[#252528] text-left">
                      <span className="text-[9px] font-mono text-[#888888] uppercase block mb-1">
                        Search Citations & Grounded Sources:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.groundingSources.slice(0, 3).map((source, sIdx) => (
                          <a 
                            key={sIdx} 
                            href={source.uri} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[9px] font-mono text-[#C5A059] hover:underline bg-[#C5A059]/5 px-2 py-0.5 rounded border border-[#C5A059]/10"
                          >
                            <Info className="w-2.5 h-2.5" />
                            {source.title.length > 20 ? source.title.substring(0, 20) + '...' : source.title}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isChatLoading && (
              <div className="flex items-center gap-2 text-left">
                <RefreshCw className="w-3.5 h-3.5 text-[#C5A059] animate-spin" />
                <span className="text-[10px] font-mono text-[#888888] animate-pulse">
                  {chatMode === 'grounded' ? 'Grounding google search data...' : 'Generating flash response...'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Form message sender */}
        <form onSubmit={handleSendMessage} className="pt-4 border-t border-[#1E1E20] flex gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isChatLoading}
            placeholder={
              chatMode === 'grounded' 
                ? "Ask about land laws in UP/Bihar (real Google Search results)..." 
                : "Ask anything (low-latency flash response)..."
            }
            className="flex-1 bg-[#141416] border border-[#262629] rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059] disabled:opacity-50 font-mono"
          />
          <button
            type="submit"
            disabled={isChatLoading || !inputMessage.trim()}
            className="p-2.5 bg-[#C5A059] text-black hover:bg-[#d5b069] rounded-xl transition-all cursor-pointer flex items-center justify-center shadow-lg disabled:opacity-50"
          >
            <Send className="w-4 h-4 text-black" />
          </button>
        </form>
      </div>
    </div>
  );
}
