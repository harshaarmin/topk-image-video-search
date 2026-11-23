import React, { useState } from 'react';
import {
  Sparkles,
  X,
  User,
  ArrowRight,
  ArrowUpRight,
  Sliders,
  Clock,
  Film,
  Layers,
  RotateCcw
} from 'lucide-react';
import { useVideoLibrary } from '../../context/VideoLibraryContext';

interface MobileVideoAskAISheetProps {
  isOpen: boolean;
  onClose: () => void;
  currentVideoId?: string;
}

export const MobileVideoAskAISheet: React.FC<MobileVideoAskAISheetProps> = ({
  isOpen,
  onClose,
  currentVideoId
}) => {
  const {
    aiMessages,
    executeVideoSearch,
    applyRefinement,
    currentInterpretedAttributes,
    currentRefinements,
    clearAiConversation
  } = useVideoLibrary();

  const [inputPrompt, setInputPrompt] = useState('');

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim()) return;
    executeVideoSearch(inputPrompt, true);
    setInputPrompt('');
  };

  const handleScenarioClick = (scenarioText: string) => {
    executeVideoSearch(scenarioText, true);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/75 backdrop-blur-xs transition-opacity duration-300">
      {/* Backdrop tap to dismiss */}
      <div className="flex-1" onClick={onClose} />

      {/* Bottom Sheet Container */}
      <div
        className="relative w-full max-h-[88vh] bg-[#0e0f13] border-t border-[#22242d] rounded-t-2xl flex flex-col shadow-2xl overflow-hidden pb-safe animate-slide-up"
        onClick={(e) => e.stopPropagation()}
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
                <span className="text-[9.5px] font-semibold px-1.5 py-0.2 rounded bg-[#FF5500]/15 text-[#FF5500] border border-[#FF5500]/30">
                  TopK Cloud
                </span>
              </div>
              <p className="text-[10px] text-[#6d717e]">
                {currentVideoId ? `Scene retrieval for ${currentVideoId}` : 'Search and refine with natural language'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={clearAiConversation}
              className="flex items-center gap-1 px-2 py-1 rounded-md bg-[#181922] text-[#8e929e] hover:text-white text-[11px] cursor-pointer"
              title="Reset conversation"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-md text-[#787c8d] hover:text-white hover:bg-[#181922] cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Conversation / Scenarios Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10 text-xs">
          {aiMessages.length === 0 ? (
            <div className="py-2 space-y-4">
              {/* Visual Welcome Card */}
              <div className="p-4 rounded-xl bg-[#14151a] border border-[#22242f] text-center space-y-2">
                <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-tr from-[#FF5500]/25 to-[#ff7700]/20 border border-[#FF5500]/40 flex items-center justify-center text-white shadow-lg shadow-orange-500/15">
                  <Sparkles className="w-5 h-5 text-[#FF5500] fill-[#FF5500]" />
                </div>
                <h3 className="font-semibold text-white text-[13px]">
                  {currentVideoId ? 'Temporal Scene Assistant' : 'Visual Discovery Assistant'}
                </h3>
                <p className="text-[11px] text-[#8e92a0] leading-relaxed">
                  {currentVideoId
                    ? `Describe a moment or camera angle. TopK pinpoints indexed scene vectors on the timeline.`
                    : "Describe what you're looking for to retrieve matching video assets using vector similarity."}
                </p>
              </div>

              {/* Scenarios / Quick Actions */}
              <div className="space-y-2">
                <div className="text-[10px] font-semibold text-[#6e7280] uppercase tracking-wider px-1">
                  {currentVideoId ? 'Try a scene search' : 'Try a search scenario'}
                </div>
                {(currentVideoId
                  ? [
                      {
                        title: 'Show scenes with the car exterior',
                        desc: 'Filter moments featuring car body and exterior profile'
                      },
                      {
                        title: 'Only wide shots',
                        desc: 'Filter cinematic landscape and wide-angle establishing shots'
                      },
                      {
                        title: 'Shorter clips (< 1 min)',
                        desc: 'Highlight quick scenes under 60 seconds duration'
                      },
                      {
                        title: 'Show aerial or drone views',
                        desc: 'Identify overhead drone captures along the coastline'
                      }
                    ]
                  : [
                      {
                        title: 'Red sports car on coastal road',
                        desc: '"Find the red sports car driving along the scenic coast"'
                      },
                      {
                        title: 'Red sneakers in motion on street',
                        desc: '"Find sneakers in motion on city asphalt streets"'
                      },
                      {
                        title: 'Fashion model in black dress',
                        desc: '"Find contemporary fashion model showcase in studio"'
                      },
                      {
                        title: 'Aerial ocean waves crashing on rocks',
                        desc: '"Find wide aerial footage of ocean waves crashing onto reefs"'
                      },
                      {
                        title: 'Keynote presenter speaking on stage',
                        desc: '"Find conference keynote speaker presenting to audience"'
                      }
                    ]
                ).map((scenario, i) => (
                  <button
                    key={i}
                    onClick={() => handleScenarioClick(scenario.title)}
                    className="w-full p-2.5 rounded-xl bg-[#13141a] hover:bg-[#1a1b22] border border-[#21232d] hover:border-[#FF5500]/50 transition-all text-left flex items-center justify-between group cursor-pointer"
                  >
                    <div className="pr-2 min-w-0">
                      <p className="font-medium text-white text-[12px] group-hover:text-[#FF5500] transition-colors truncate">
                        {scenario.title}
                      </p>
                      <p className="text-[10.5px] text-[#717585] mt-0.5 line-clamp-1">{scenario.desc}</p>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#5e6272] group-hover:text-white shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3 pb-2">
              {aiMessages.map((msg, i) => (
                <div
                  key={msg.id || i}
                  className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.sender === 'assistant' && (
                    <div className="w-6 h-6 rounded-lg bg-[#201814] border border-[#FF5500]/40 flex items-center justify-center shrink-0 mt-0.5 text-[#FF5500]">
                      <Sparkles className="w-3 h-3 fill-current" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl p-3 leading-relaxed text-[11.5px] ${
                      msg.sender === 'user'
                        ? 'bg-[#1e202b] text-white border border-[#2a2d3c]'
                        : 'bg-[#13141a] border border-[#22242f] text-[#cfd2de]'
                    }`}
                  >
                    <p>{msg.text}</p>

                    {msg.resultCount !== undefined && (
                      <div className="mt-2 pt-2 border-t border-[#1e202a] flex items-center gap-3 text-[10.5px] text-[#787c8c]">
                        <span className="flex items-center gap-1">
                          <Film className="w-3 h-3 text-[#FF5500]" />
                          <strong className="text-white">{msg.resultCount}</strong> results
                        </span>
                      </div>
                    )}
                  </div>

                  {msg.sender === 'user' && (
                    <div className="w-6 h-6 rounded-lg bg-[#191a22] border border-[#282a36] flex items-center justify-center shrink-0 mt-0.5 text-[#8e92a2]">
                      <User className="w-3 h-3" />
                    </div>
                  )}
                </div>
              ))}

              {/* Interpreted Attributes */}
              {currentInterpretedAttributes && (
                <div className="p-3 rounded-xl bg-[#131419] border border-[#222430] space-y-2">
                  <div className="text-[10px] font-semibold text-[#6e7280] uppercase tracking-wider">
                    Interpreted Attributes
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {currentInterpretedAttributes.subjects.map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded-md bg-[#1a1b24] border border-[#262838] text-[10.5px] text-[#cfd2de]">
                        Subject: {s}
                      </span>
                    ))}
                    {currentInterpretedAttributes.actions.map((a) => (
                      <span key={a} className="px-2 py-0.5 rounded-md bg-[#1a1b24] border border-[#262838] text-[10.5px] text-[#cfd2de]">
                        Action: {a}
                      </span>
                    ))}
                    {currentInterpretedAttributes.locations.map((l) => (
                      <span key={l} className="px-2 py-0.5 rounded-md bg-[#1a1b24] border border-[#262838] text-[10.5px] text-[#cfd2de]">
                        Location: {l}
                      </span>
                    ))}
                    {currentInterpretedAttributes.shotTypes.map((st) => (
                      <span key={st} className="px-2 py-0.5 rounded-md bg-[#1a1b24] border border-[#262838] text-[10.5px] text-[#cfd2de]">
                        Shot: {st}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Refinement Options */}
              {currentRefinements.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[10px] font-semibold text-[#6e7280] uppercase tracking-wider px-1">
                    Refine results
                  </div>
                  <div className="space-y-1.5">
                    {currentRefinements.map((ref, idx) => (
                      <button
                        key={idx}
                        onClick={() => applyRefinement(ref)}
                        className="w-full flex items-center justify-between p-2 rounded-xl bg-[#13141a] hover:bg-[#1a1b22] border border-[#21232d] hover:border-[#FF5500]/50 text-left transition-colors cursor-pointer group"
                      >
                        <span className="text-[11px] text-[#d0d3de] group-hover:text-white truncate pr-2">
                          {ref}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#5e6272] group-hover:text-[#FF5500] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Input Area */}
        <div className="p-3 border-t border-[#181920] bg-[#0c0d11] relative z-10">
          <form onSubmit={handleSend} className="relative flex items-center">
            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Describe what you're looking for or refine search..."
              className="w-full bg-[#14151a] border border-[#232530] focus:border-[#FF5500]/60 rounded-xl pl-3 pr-10 py-2.5 text-xs text-white placeholder-[#585c6c] outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!inputPrompt.trim()}
              className="absolute right-1.5 w-7 h-7 rounded-lg bg-[#FF5500] hover:bg-[#ff6a1a] disabled:bg-[#202129] disabled:text-[#4a4d5b] text-white flex items-center justify-center transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
