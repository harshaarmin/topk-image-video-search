import React, { useState } from 'react';
import {
  Sparkles,
  X,
  User,
  ArrowRight,
  Image as ImageIcon,
  UserX,
  Calendar,
  Maximize,
  Sliders,
  ArrowUpRight
} from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { RefinementOption } from '../../types';

interface MobileAskAISheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileAskAISheet: React.FC<MobileAskAISheetProps> = ({ isOpen, onClose }) => {
  const {
    aiMessages,
    executeAISearch,
    applyRefinement,
    currentInterpretedAttributes,
    currentRefinements,
    clearAiConversation,
    removeFilterChip
  } = useLibrary();

  const [inputPrompt, setInputPrompt] = useState('');

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim()) return;
    executeAISearch(inputPrompt);
    setInputPrompt('');
  };

  const getRefinementIcon = (name: RefinementOption['iconName']) => {
    switch (name) {
      case 'image':
        return <ImageIcon className="w-3.5 h-3.5 text-[#8e929e]" />;
      case 'user-x':
        return <UserX className="w-3.5 h-3.5 text-[#8e929e]" />;
      case 'calendar':
        return <Calendar className="w-3.5 h-3.5 text-[#8e929e]" />;
      case 'maximize':
        return <Maximize className="w-3.5 h-3.5 text-[#8e929e]" />;
      case 'sliders':
        return <Sliders className="w-3.5 h-3.5 text-[#8e929e]" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 text-[#8e929e]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/75 backdrop-blur-xs transition-opacity duration-300">
      {/* Backdrop tap to dismiss */}
      <div className="flex-1" onClick={onClose} />

      {/* Bottom Sheet Container */}
      <div
        className="relative w-full max-h-[88vh] bg-[#0e0f13] border-t border-[#22242d] rounded-t-2xl flex flex-col shadow-2xl overflow-hidden pb-safe relative"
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
              <h2 className="font-semibold text-white text-[14px]">Ask AI</h2>
              <p className="text-[10px] text-[#6d717e]">Search and refine with natural language</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button type="button"
              onClick={clearAiConversation}
              className="px-2 py-1 rounded-md bg-[#181922] text-[#8e929e] hover:text-white text-[11px]"
            >
              Reset
            </button>
            <button type="button"
              onClick={onClose}
              className="p-1.5 rounded-full bg-[#181922] text-[#8e929e] hover:text-white"
              aria-label="Close Ask AI"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Conversation */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[12px] relative z-10">
          {aiMessages.length === 0 ? (
            <div className="py-2 space-y-4">
              <div className="p-4 rounded-xl bg-[#14151a] border border-[#22242f] text-center space-y-1.5">
                <Sparkles className="w-6 h-6 text-[#FF5500] fill-[#FF5500] mx-auto animate-pulse" />
                <h3 className="font-semibold text-white text-xs">Visual Discovery Assistant</h3>
                <p className="text-[11px] text-[#8e92a0]">
                  Describe any scene or pick a preset search below to filter the gallery.
                </p>
              </div>

              <div className="space-y-1.5">
                {[
                  { label: 'Red sneakers on white background', prompt: 'red sneakers on a white background, studio shots only' },
                  { label: 'Black jackets photographed outdoors', prompt: 'Show black jackets photographed outdoors' },
                  { label: 'Brown leather handbags', prompt: 'Find brown leather handbags with a neutral background' },
                  { label: 'Editorial portraits with natural window light', prompt: 'Find portraits with natural window light and a neutral background' }
                ].map(item => (
                  <button type="button"
                    key={item.label}
                    onClick={() => {
                      executeAISearch(item.prompt);
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-[#131418] border border-[#20222a] text-xs transition-colors flex items-center justify-between"
                  >
                    <span className="text-[#d4d7e2] font-medium">{item.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#6c707d]" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {aiMessages.map(msg => (
                <div key={msg.id} className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#6e727f]">
                    {msg.sender === 'user' ? (
                      <>
                        <div className="w-4 h-4 rounded-full bg-[#20222a] flex items-center justify-center text-white">
                          <User className="w-2.5 h-2.5" />
                        </div>
                        <span className="font-medium text-[#c4c7d2]">You</span>
                      </>
                    ) : (
                      <>
                        <div className="w-4 h-4 rounded-full bg-[#1c1d25] border border-[#2b2d39] flex items-center justify-center">
                          <span className="w-1.5 h-1.5 bg-white rounded-xs" />
                        </div>
                        <span className="font-medium text-[#c4c7d2]">Topk</span>
                      </>
                    )}
                    <span>·</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  <div
                    className={`p-3 rounded-xl border leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#181921] border-[#252836] text-[#e1e4ec]'
                        : 'bg-[#181921] border-[#252836] text-[#cfd2dd]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {/* Interpreted as Section */}
              {currentInterpretedAttributes && (
                <div className="pt-2 border-t border-[#181920] space-y-2">
                  <div className="text-[11px] font-medium text-[#7d8190]">Interpreted as</div>
                  <div className="flex flex-wrap gap-1.5">
                    {currentInterpretedAttributes.subject?.map(s => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#16171d] border border-[#252836] text-[#d4d7e1] text-[11px]"
                      >
                        <span className="capitalize">{s}</span>
                        <button type="button" onClick={() => removeFilterChip(s)} className="text-[#686c78]">×</button>
                      </span>
                    ))}
                    {currentInterpretedAttributes.dominantColor?.map(c => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#16171d] border border-[#252836] text-[#d4d7e1] text-[11px]"
                      >
                        <span className="capitalize">{c}</span>
                        <button type="button" onClick={() => removeFilterChip(c)} className="text-[#686c78]">×</button>
                      </span>
                    ))}
                    {currentInterpretedAttributes.background?.map(b => (
                      <span
                        key={b}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#16171d] border border-[#252836] text-[#d4d7e1] text-[11px]"
                      >
                        <span className="capitalize">{b}</span>
                        <button type="button" onClick={() => removeFilterChip(b)} className="text-[#686c78]">×</button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Refine results Section */}
              {currentRefinements && currentRefinements.length > 0 && (
                <div className="pt-2 border-t border-[#181920] space-y-2">
                  <div className="text-[11px] font-medium text-[#7d8190]">Refine results</div>
                  <div className="space-y-1.5">
                    {currentRefinements.map(ref => (
                      <button type="button"
                        key={ref.id}
                        onClick={() => {
                          applyRefinement(ref);
                        }}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#14151a] border border-[#22242f] text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2 text-[#d0d3de]">
                          {getRefinementIcon(ref.iconName)}
                          <span className="text-[11px]">{ref.label}</span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#646875]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Composer Input at Bottom */}
        <div className="p-3 border-t border-[#181920] bg-[#0c0d10] relative z-10">
          <form onSubmit={handleSend} className="relative">
            <div className="ai-composer-box h-[44px] min-h-[44px] max-h-[44px] flex items-center w-full bg-[#14151a] ring-1 ring-[#242733] ring-inset rounded-xl px-2.5">
              <input
                type="text"
                value={inputPrompt}
                onChange={e => setInputPrompt(e.target.value)}
                placeholder="Describe what you're looking for or refine..."
                className="ai-composer-input h-[44px] min-h-[44px] max-h-[44px] flex-1 bg-transparent px-1 text-[12px] text-white placeholder-[#5a5e6d] focus:outline-none leading-[44px]"
              />
              <button
                type="submit"
                disabled={!inputPrompt.trim()}
                className="ai-submit-btn w-[36px] h-[36px] min-w-[36px] min-h-[36px] max-w-[36px] max-h-[36px] p-0 rounded-xl bg-[#FF5500] text-white hover:bg-[#ff6a1a] disabled:opacity-30 flex items-center justify-center shrink-0 cursor-pointer shadow-xs"
                aria-label="Send message"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
