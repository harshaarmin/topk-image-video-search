import React from 'react';
import { Sparkles, X, User, ArrowRight, ArrowUpRight, RotateCcw, Paperclip } from '../ui/icons';
import { AIMessage } from '../../types';
import { AIScenarioItem } from './SharedAskAIPanel';
import { useTheme } from '../../context/ThemeContext';

interface SharedMobileAskAISheetProps {
  isOpen: boolean;
  onClose: () => void;
  onClearConversation: () => void;
  resetTitle?: string;
  welcomeTitle?: string;
  welcomeDescription?: string;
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
  onReferenceImageClick?: () => void;
}

/** Shared Mobile Ask AI bottom sheet shell for Image & Video retrieval. */
export const SharedMobileAskAISheet: React.FC<SharedMobileAskAISheetProps> = ({
  isOpen,
  onClose,
  onClearConversation,
  resetTitle,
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
  onReferenceImageClick
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/75 backdrop-blur-xs transition-opacity duration-300">
      {/* Backdrop tap to dismiss */}
      <div className="flex-1" onClick={onClose} />

      {/* Bottom Sheet Container (At least 70% of device height as requested) */}
      <div
        style={{ height: '75dvh', minHeight: '70dvh', maxHeight: '90dvh' }}
        className={`relative w-full h-[75vh] h-[75dvh] min-h-[70vh] min-h-[70dvh] max-h-[90vh] max-h-[90dvh] border-t rounded-t-2xl flex flex-col shadow-2xl overflow-hidden pb-safe animate-slide-up transition-colors ${
          isLight ? 'bg-white border-[#e2e4ea] text-[#121316]' : 'bg-[#080808] border-[#222222] text-white'
        }`}
        onClick={e => e.stopPropagation()}
      >
        {/* Soft Ambient Glow in Top-Right in Brand Orange */}
        <div
          className="absolute -top-10 -right-10 w-44 h-44 rounded-full blur-2xl opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #FF5500 0%, #ff7700 35%, transparent 70%)' }}
        />

        {/* Drag handle */}
        <div className="w-full pt-2.5 pb-1 flex justify-center">
          <div className={`w-10 h-1 rounded-full ${isLight ? 'bg-[#d0d4dc]' : 'bg-[#2a2a2a]'}`} />
        </div>

        {/* Sheet Header (Identical to Web/Desktop Header) */}
        <div className={`px-4 py-3 border-b flex items-center justify-between relative z-10 ${
          isLight ? 'border-[#e8e5df]' : 'border-[#141414]'
        }`}>
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#ff5500]/15 border border-[#FF5500]/40 text-[#FF5500] shadow-xs shrink-0">
              <Sparkles className="w-3.5 h-3.5 fill-[#FF5500]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className={`font-semibold text-[14px] tracking-tight ${isLight ? 'text-[#121316]' : 'text-white'}`}>Ask AI</h2>
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[#FF5500]/15 text-[#FF5500] border border-[#FF5500]/30">
                  TopK Cloud
                </span>
              </div>
              <p className="text-[11px] text-[#717688] mt-0.5">Search and refine with natural language</p>
            </div>
          </div>

          {/* Header Action Buttons (Reset and Close) - Exactly matching Web */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onClearConversation}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer border ${
                isLight
                  ? 'bg-[#f4f2ee] hover:bg-[#eae7e0] text-[#121316] border-[#e2e4ea]'
                  : 'bg-[#141414] hover:bg-[#1f1f1f] text-white hover:text-white border-[#262626]'
              }`}
              title={resetTitle || "Reset conversation"}
            >
              <RotateCcw className="w-3.5 h-3.5 text-white" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isLight ? 'text-[#525866] hover:text-[#121316] hover:bg-[#f4f2ee]' : 'text-[#9ea3b8] hover:text-white hover:bg-[#141414]'
              }`}
              aria-label="Close Ask AI"
              title="Close panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Conversation / Scenarios Body (Suggestions pushed to bottom directly on top of composer, consistent with desktop) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[12px] relative z-10 flex flex-col">
          {messages.length === 0 ? (
            <div className="space-y-2 mt-auto">
              <div className="text-[10px] font-semibold text-[#717688] uppercase tracking-wider px-1">
                {scenariosHeading}
              </div>
              {scenarios.map(item => (
                <button
                  type="button"
                  key={item.label}
                  onClick={() => onScenarioClick(item.prompt)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between group cursor-pointer ${
                    isLight
                      ? 'bg-[#f8f6f2] hover:bg-[#fff4ec] border-[#e2e4ea] hover:border-[#ffd7bd]'
                      : 'bg-[#0e0e0e] hover:bg-[#1c1613] border-[#1f1f1f] hover:border-[#FF5500]/50'
                  }`}
                >
                  <div className="pr-2 min-w-0">
                    <p className={`font-medium text-[12px] transition-colors truncate ${
                      isLight ? 'text-[#121316] group-hover:text-[#ff5500]' : 'text-white group-hover:text-[#FF5500]'
                    }`}>
                      {item.label}
                    </p>
                    <p className="text-[10px] text-[#717688] mt-0.5 line-clamp-1">
                      {item.preview ?? `"${item.prompt}"`}
                    </p>
                  </div>
                  <ArrowUpRight className={`w-3.5 h-3.5 shrink-0 ${
                    isLight ? 'text-[#717688] group-hover:text-[#ff5500]' : 'text-[#717688] group-hover:text-white'
                  }`} />
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3 pb-2">
              {messages.map((msg, i) => (
                <div key={msg.id || i} className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#717688]">
                    {msg.sender === 'user' ? (
                      <>
                        <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                          isLight ? 'bg-[#e2e4ea] text-[#121316]' : 'bg-[#1f1f1f] text-white'
                        }`}>
                          <User className="w-2.5 h-2.5" />
                        </div>
                        <span className={`font-medium ${isLight ? 'text-[#525866]' : 'text-[#9ea3b8]'}`}>You</span>
                      </>
                    ) : (
                      <>
                        <div className="w-4 h-4 rounded-full bg-[#2a170f] border border-[#FF5500]/50 flex items-center justify-center">
                          <span className="w-1.5 h-1.5 bg-[#FF5500] rounded-xs" />
                        </div>
                        <span className={`font-medium ${isLight ? 'text-[#121316]' : 'text-white'}`}>TopK AI</span>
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
                    className={`p-3 rounded-xl border leading-relaxed ${
                      msg.sender === 'user'
                        ? isLight
                          ? 'bg-[#f0f2f5] border-[#e2e4ea] text-[#121316]'
                          : 'bg-[#141414] border-[#222222] text-white'
                        : isLight
                        ? 'bg-white border-[#ffd7bd] text-[#121316] shadow-xs'
                        : 'bg-[#161413] border-[#311f18] text-white'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {matchedScenesSlot}
              {interpretedAttributesSlot}
              {refinementsSlot}
            </div>
          )}
        </div>

        {/* Composer Input at Bottom (matching 44px height across bar and outside button) */}
        <div className={`p-3 border-t relative z-10 ${isLight ? 'border-[#e8e5df] bg-[#faf8f5]' : 'border-[#141414] bg-[#050505]'}`}>
          <form onSubmit={onSend} className="flex items-center gap-2 w-full">
            <div className={`ai-composer-box flex-1 h-[44px] min-h-[44px] max-h-[44px] flex items-center rounded-xl px-3 transition-all ${
              isLight
                ? 'bg-white ring-1 ring-[#d9dfe8] ring-inset focus-within:ring-[#ff5500] focus-within:bg-white focus-within:shadow-[0_0_0_1px_rgba(255,85,0,0.55),0_4px_18px_rgba(0,0,0,0.06)]'
                : 'bg-[#0e0e0e] ring-1 ring-[#222222] ring-inset focus-within:ring-[#333333] focus-within:bg-[#0e0e0e] focus-within:shadow-[0_0_0_1px_rgba(62,66,86,0.55),0_4px_18px_rgba(0,0,0,0.22)]'
            }`}>
              <input
                type="text"
                value={inputPrompt}
                onChange={e => onInputChange(e.target.value)}
                placeholder={inputPlaceholder}
                className={`ai-composer-input h-[44px] min-h-[44px] max-h-[44px] flex-1 bg-transparent text-[12px] focus:outline-none leading-[44px] ${
                  isLight ? 'text-[#121316] placeholder-[#8c92a4]' : 'text-white placeholder-[#717688]'
                }`}
              />
            </div>
            {onReferenceImageClick && (
              <button
                type="button"
                onClick={onReferenceImageClick}
                className={`compact-btn h-[44px] w-[44px] min-h-[44px] min-w-[44px] max-h-[44px] max-w-[44px] p-0 rounded-xl flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0 border ${
                  isLight
                    ? 'bg-white border-[#d9dfe8] hover:border-[#ff5500] text-[#ff5500]'
                    : 'bg-[#0e0e0e] border-[#222222] hover:border-[#333333] text-[#717688] hover:text-white'
                }`}
                title="Attach files"
                aria-label="Attach files"
              >
                <Paperclip className="w-4 h-4 text-[#ff8a24]" />
              </button>
            )}
            <button
              type="submit"
              disabled={isSendDisabled}
              className="ai-submit-btn h-[44px] w-[44px] min-h-[44px] min-w-[44px] max-h-[44px] max-w-[44px] p-0 rounded-xl bg-[#FF5500] text-white hover:bg-[#ff6a1a] disabled:opacity-30 flex items-center justify-center shrink-0 cursor-pointer shadow-md active:scale-95"
              aria-label="Send message"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
