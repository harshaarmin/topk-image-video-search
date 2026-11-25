import React from 'react';
import { Sparkles, X, User, ArrowRight, ArrowUpRight, RotateCcw, Camera } from '../ui/icons';
import { AIMessage } from '../../types';
import { AIScenarioItem } from './SharedAskAIPanel';

interface SharedMobileAskAISheetProps {
  isOpen: boolean;
  onClose: () => void;
  onClearConversation: () => void;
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
  onReferenceImageClick?: () => void;
}

/** Shared Mobile Ask AI bottom sheet shell for Image & Video retrieval. */
export const SharedMobileAskAISheet: React.FC<SharedMobileAskAISheetProps> = ({
  isOpen,
  onClose,
  onClearConversation,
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
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/75 backdrop-blur-xs transition-opacity duration-300">
      {/* Backdrop tap to dismiss */}
      <div className="flex-1" onClick={onClose} />

      {/* Bottom Sheet Container */}
      <div
        className="relative w-full max-h-[88vh] bg-[#0e0f13] border-t border-[#22242d] rounded-t-2xl flex flex-col shadow-2xl overflow-hidden pb-safe animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Soft Ambient Glow in Top-Right in Brand Orange */}
        <div
          className="absolute -top-10 -right-10 w-44 h-44 rounded-full blur-2xl opacity-25 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #FF5500 0%, #ff7700 35%, transparent 70%)' }}
        />

        {/* Drag handle */}
        <div className="w-full pt-2.5 pb-1 flex justify-center">
          <div className="w-10 h-1 bg-[#2e313d] rounded-full" />
        </div>

        {/* Sheet Header */}
        <div className="px-4 py-2.5 border-b border-[#181920] flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-[#1f1612] border border-[#FF5500]/40 text-[#FF5500]">
              <Sparkles className="w-3.5 h-3.5 fill-[#FF5500]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="font-semibold text-white text-[14px]">Ask AI</h2>
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[#FF5500]/15 text-[#FF5500] border border-[#FF5500]/30">
                  TopK Cloud
                </span>
              </div>
              <p className="text-[10px] text-[#717688]">Search and refine with natural language</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onClearConversation}
              className="flex items-center gap-1 px-2 py-1 rounded-md bg-[#181922] text-[#717688] hover:text-white text-[11px] cursor-pointer"
              title="Reset conversation"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-[#717688] hover:text-white hover:bg-[#181922] cursor-pointer"
              aria-label="Close Ask AI"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Conversation / Scenarios Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[12px] relative z-10">
          {messages.length === 0 ? (
            <div className="py-2 space-y-4">
              <div className="p-4 rounded-xl bg-[#14151a] border border-[#22242f] text-center space-y-2">
                <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-tr from-[#FF5500]/25 to-[#ff7700]/20 border border-[#FF5500]/40 flex items-center justify-center text-white shadow-lg shadow-orange-500/15">
                  <Sparkles className="w-5 h-5 text-[#FF5500] fill-[#FF5500] animate-pulse" />
                </div>
                <h3 className="font-semibold text-white text-[13px]">{welcomeTitle}</h3>
                <p className="text-[11px] text-[#717688] leading-relaxed">{welcomeDescription}</p>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-semibold text-[#717688] uppercase tracking-wider px-1">
                  {scenariosHeading}
                </div>
                {scenarios.map(item => (
                  <button
                    type="button"
                    key={item.label}
                    onClick={() => onScenarioClick(item.prompt)}
                    className="w-full text-left p-2.5 rounded-xl bg-[#13141a] hover:bg-[#1a1b22] border border-[#21232d] hover:border-[#FF5500]/50 transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="pr-2 min-w-0">
                      <p className="font-medium text-white text-[12px] group-hover:text-[#FF5500] transition-colors truncate">
                        {item.label}
                      </p>
                      <p className="text-[10px] text-[#717688] mt-0.5 line-clamp-1">
                        {item.preview ?? `"${item.prompt}"`}
                      </p>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#717688] group-hover:text-white shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3 pb-2">
              {messages.map((msg, i) => (
                <div key={msg.id || i} className="space-y-1.5">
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
                    className={`p-3 rounded-xl border leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#181921] border-[#252836] text-white'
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
        <div className="p-3 border-t border-[#181920] bg-[#0c0d10] relative z-10">
          <form onSubmit={onSend} className="flex items-center gap-2 w-full">
            <div className="ai-composer-box flex-1 h-[44px] min-h-[44px] max-h-[44px] flex items-center bg-[#14151a] ring-1 ring-[#242733] ring-inset focus-within:ring-[#3e4256] focus-within:bg-[#12141c] focus-within:shadow-[0_0_0_1px_rgba(62,66,86,0.55),0_4px_18px_rgba(0,0,0,0.22)] rounded-xl px-3 transition-all">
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
                className="compact-btn h-[44px] w-[44px] min-h-[44px] min-w-[44px] max-h-[44px] max-w-[44px] p-0 rounded-xl bg-[#14151a] border border-[#242733] hover:border-[#3e4256] text-[#717688] hover:text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0"
                title="Add reference image"
                aria-label="Add reference image"
              >
                <Camera className="w-4 h-4 text-[#ff8a24]" />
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
