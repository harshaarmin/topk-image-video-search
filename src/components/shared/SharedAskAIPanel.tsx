import React from 'react';
import { Sparkles, Plus, X, User, ArrowRight, Image as ImageIcon, Camera, ArrowUpRight } from '../ui/icons';
import { useAiPanelWidth } from '../../hooks/useAiPanelWidth';
import { AIMessage } from '../../types';

export interface AIScenarioItem {
  label: string;
  prompt: string;
  preview?: string;
}

interface SharedAskAIPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onClearConversation: () => void;
  resetTitle?: string;
  inDrawer?: boolean;
  welcomeTitle: string;
  welcomeDescription: string;
  scenariosHeading: string;
  scenarios: AIScenarioItem[];
  onScenarioClick: (prompt: string) => void;
  messages: AIMessage[];
  matchedScenesSlot?: React.ReactNode;
  interpretedAttributesSlot?: React.ReactNode;
  refinementsSlot?: React.ReactNode;
  inputPrompt: string;
  onInputChange: (value: string) => void;
  onSend: (e: React.FormEvent) => void;
  inputPlaceholder: string;
  isSendDisabled: boolean;
  referenceImageTitle?: string;
  onReferenceImageClick?: () => void;
}

/** Shared desktop & tablet-drawer Ask AI assistant shell for Image & Video retrieval. */
export const SharedAskAIPanel: React.FC<SharedAskAIPanelProps> = ({
  isOpen,
  onClose,
  onClearConversation,
  resetTitle = 'New conversation',
  inDrawer = false,
  welcomeTitle,
  welcomeDescription,
  scenariosHeading,
  scenarios,
  onScenarioClick,
  messages,
  matchedScenesSlot,
  interpretedAttributesSlot,
  refinementsSlot,
  inputPrompt,
  onInputChange,
  onSend,
  inputPlaceholder,
  isSendDisabled,
  referenceImageTitle = 'Add reference image',
  onReferenceImageClick
}) => {
  const { panelWidth, isResizing, startResizing } = useAiPanelWidth();

  if (!isOpen) {
    return null;
  }

  const panelStyle = inDrawer
    ? { width: '100%', minWidth: '100%', maxWidth: '100%' }
    : { width: `${panelWidth}px`, minWidth: `${panelWidth}px`, maxWidth: `${panelWidth}px` };

  return (
    <aside
      style={panelStyle}
      className={`ai-dock shrink-0 bg-[#0e0f13] border-l border-[#252936] h-full flex flex-col text-[12px] relative overflow-hidden ${
        isResizing ? 'select-none' : ''
      }`}
    >
      {/* Dynamic Drag Handle on Left Edge for Resizing Width */}
      <div
        onMouseDown={startResizing}
        className={`absolute left-0 top-0 bottom-0 w-2.5 cursor-ew-resize z-30 transition-all group flex items-center justify-center ${
          isResizing ? 'bg-[#FF5500] shadow-[0_0_12px_rgba(255,85,0,0.8)]' : 'hover:bg-[#FF5500]/40'
        }`}
        title="Drag left/right to resize Ask AI width"
      >
        <div className="w-1 h-8 rounded-full bg-white/20 group-hover:bg-[#FF5500] transition-colors" />
      </div>

      {/* Signature TopK Geometric Pattern & Brand Orange Ambient Glow */}
      <div className="absolute top-0 right-0 pointer-events-none select-none z-0 overflow-hidden w-52 h-40">
        <div
          className="absolute -top-10 -right-10 w-48 h-48 rounded-full blur-2xl opacity-25"
          style={{ background: 'radial-gradient(circle, #FF5500 0%, #ff7700 40%, transparent 70%)' }}
        />
        <svg
          className="absolute top-2 right-2 w-36 h-28 opacity-40"
          viewBox="0 0 140 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="90" y="2" width="10" height="10" rx="1.5" fill="#4d2417" opacity="0.4" />
          <rect x="104" y="2" width="10" height="10" rx="1.5" fill="#7d3419" opacity="0.5" />
          <rect x="118" y="2" width="10" height="10" rx="1.5" fill="#b3471c" opacity="0.6" />
          <rect x="76" y="16" width="10" height="10" rx="1.5" fill="#3b1b11" opacity="0.3" />
          <rect x="90" y="16" width="10" height="10" rx="1.5" fill="#662914" opacity="0.45" />
          <rect x="104" y="16" width="10" height="10" rx="1.5" fill="#a83f19" opacity="0.6" />
          <rect x="118" y="16" width="10" height="10" rx="1.5" fill="#FF5500" opacity="0.8" />
          <rect x="62" y="30" width="10" height="10" rx="1.5" fill="#3b1b11" opacity="0.25" />
          <rect x="76" y="30" width="10" height="10" rx="1.5" fill="#52200f" opacity="0.4" />
          <rect x="90" y="30" width="10" height="10" rx="1.5" fill="#8c3414" opacity="0.55" />
          <rect x="104" y="30" width="10" height="10" rx="1.5" fill="#cc4616" opacity="0.7" />
          <rect x="76" y="44" width="10" height="10" rx="1.5" fill="#4a1c0d" opacity="0.3" />
          <rect x="90" y="44" width="10" height="10" rx="1.5" fill="#752b11" opacity="0.45" />
          <rect x="104" y="44" width="10" height="10" rx="1.5" fill="#b03e14" opacity="0.55" />
          <rect x="90" y="58" width="10" height="10" rx="1.5" fill="#4a1c0d" opacity="0.25" />
          <rect x="104" y="58" width="10" height="10" rx="1.5" fill="#752b11" opacity="0.35" />
        </svg>
      </div>

      {/* AI Panel Header */}
      <div className="ai-dock-header p-4 border-b border-[#181920] flex items-center justify-between relative z-10">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 p-1.5 rounded-lg bg-[#1f1612] border border-[#FF5500]/40 text-[#FF5500] shadow-xs">
            <Sparkles className="w-3.5 h-3.5 fill-[#FF5500]" />
          </div>
          <div>
            <h2 className="font-semibold text-white text-[14px] tracking-tight flex items-center gap-2">
              <span>Ask AI</span>
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[#FF5500]/15 text-[#FF5500] border border-[#FF5500]/30">
                TopK Cloud
              </span>
            </h2>
            <p className="text-[11px] text-[#717688] mt-0.5">Search and refine with natural language</p>
          </div>
        </div>

        {/* Header Action Buttons (+ and x) */}
        <div className="flex items-center gap-1.5 text-[#717688]">
          <button
            type="button"
            onClick={onClearConversation}
            className="w-6 h-6 flex items-center justify-center rounded-md bg-[#16171d]/90 hover:bg-[#20222b] border border-[#262836] hover:text-white transition-colors cursor-pointer"
            title={resetTitle}
          >
            <Plus className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center rounded-md bg-[#16171d]/90 hover:bg-[#20222b] border border-[#262836] hover:text-white transition-colors cursor-pointer"
            title="Close panel"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Conversation or Welcome State */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10">
        {messages.length === 0 ? (
          <div className="py-2 space-y-4">
            {/* Visual Welcome Card */}
            <div className="p-4 rounded-xl bg-[#14151a] border border-[#22242f] relative overflow-hidden text-center space-y-2 shadow-xs">
              <div className="w-11 h-11 mx-auto rounded-xl bg-gradient-to-tr from-[#FF5500]/25 to-[#ff7700]/20 border border-[#FF5500]/40 flex items-center justify-center text-white shadow-lg shadow-orange-500/15">
                <Sparkles className="w-5 h-5 text-[#FF5500] fill-[#FF5500] animate-pulse" />
              </div>
              <h3 className="font-semibold text-white text-[13px] tracking-tight">{welcomeTitle}</h3>
              <p className="text-[11px] text-[#717688] leading-relaxed">{welcomeDescription}</p>
            </div>

            {/* Clickable Example Scenarios */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-[#717688] uppercase tracking-wider px-1">
                {scenariosHeading}
              </div>
              {scenarios.map(item => (
                <button
                  type="button"
                  key={item.label}
                  onClick={() => onScenarioClick(item.prompt)}
                  className="w-full text-left p-2.5 rounded-xl bg-[#131418] hover:bg-[#1c1613] border border-[#20222a] hover:border-[#FF5500]/40 text-[11px] transition-all cursor-pointer group flex items-center justify-between"
                >
                  <div className="min-w-0 pr-2">
                    <span className="font-medium text-[#9ea3b8] group-hover:text-white block">
                      {item.label}
                    </span>
                    <span className="text-[10px] text-[#717688] block mt-0.5 truncate">
                      {item.preview ?? `"${item.prompt}"`}
                    </span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#717688] group-hover:text-[#FF5500] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-2" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <div key={msg.id || i} className="space-y-1.5 animate-fade-in">
                <div className="flex items-center gap-1.5 text-[11px] text-[#717688]">
                  {msg.sender === 'user' ? (
                    <>
                      <div className="w-4 h-4 rounded-full bg-[#20222a] flex items-center justify-center text-white">
                        <User className="w-2.5 h-2.5" />
                      </div>
                      <span className="font-medium text-[#9ea3b8]">You</span>
                    </>
                  ) : (
                    <>
                      <div className="w-4 h-4 rounded-full bg-[#2a170f] border border-[#FF5500]/50 flex items-center justify-center">
                        <span className="w-1.5 h-1.5 bg-[#FF5500] rounded-xs" />
                      </div>
                      <span className="font-medium text-white">TopK AI</span>
                    </>
                  )}
                  {msg.timestamp && (
                    <>
                      <span>·</span>
                      <span>{msg.timestamp}</span>
                    </>
                  )}
                </div>

                <div
                  className={`p-3 rounded-xl border text-[12px] leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#181921] border-[#252836] text-white'
                      : 'bg-[#161413] border-[#311f18] text-white shadow-xs'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {matchedScenesSlot}
            {interpretedAttributesSlot}
            {refinementsSlot}
          </>
        )}
      </div>

      {/* AI Composer Bottom Input (matching 44px height across bar and outside buttons) */}
      <div className="p-3 border-t border-[#181920] bg-[#0c0d10] relative z-10">
        <form onSubmit={onSend} className="flex items-center gap-2 w-full">
          <div className="ai-composer-box flex-1 h-[44px] min-h-[44px] max-h-[44px] flex items-center bg-[#171b24] ring-1 ring-[#303746] ring-inset hover:ring-[#4a5366] focus-within:ring-[#68748b] focus-within:bg-[#1b202b] focus-within:shadow-[0_0_0_1px_rgba(104,116,139,0.42),0_12px_28px_rgba(0,0,0,0.3)] rounded-xl px-3 transition-all shadow-[0_8px_20px_rgba(0,0,0,0.16)]">
            <input
              type="text"
              value={inputPrompt}
              onChange={e => onInputChange(e.target.value)}
              placeholder={inputPlaceholder}
              className="ai-composer-input h-[44px] min-h-[44px] max-h-[44px] flex-1 bg-transparent text-[12px] text-white placeholder-[#717688] focus:outline-none leading-[44px]"
            />
          </div>

          {onReferenceImageClick && (
            <button
              type="button"
              onClick={onReferenceImageClick}
              className="compact-btn h-[44px] w-[44px] min-h-[44px] min-w-[44px] max-h-[44px] max-w-[44px] p-0 rounded-xl bg-[#171b24] border border-[#303746] hover:border-[#4a5366] text-[#717688] hover:text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0"
              title={referenceImageTitle}
              aria-label={referenceImageTitle}
            >
              <Camera className="w-4 h-4 text-[#ff8a24]" />
            </button>
          )}

          <button
            type="submit"
            disabled={isSendDisabled}
            className="ai-submit-btn h-[44px] w-[44px] min-h-[44px] min-w-[44px] max-h-[44px] max-w-[44px] p-0 rounded-xl bg-[#FF5500] text-white hover:bg-[#ff6a1a] disabled:opacity-25 disabled:hover:bg-[#FF5500] flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95 shrink-0"
            title="Send query"
            aria-label="Send query"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </aside>
  );
};
