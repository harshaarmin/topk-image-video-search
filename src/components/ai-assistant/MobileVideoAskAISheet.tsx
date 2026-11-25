import React, { useState } from 'react';
import {
  Sparkles,
  X,
  User,
  ArrowRight,
  ArrowUpRight,
  Clock,
  Film,
  Play,
  RotateCcw
} from '../ui/icons';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useToast } from '../../context/ToastContext';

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
    aiSearchState,
    executeAISceneSearch,
    applyRefinement,
    currentInterpretedAttributes,
    currentRefinements,
    clearAiConversation,
    requestSeek
  } = useVideoLibrary();

  const { showToast } = useToast();
  const [inputPrompt, setInputPrompt] = useState('');

  if (!isOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = inputPrompt.trim();
    if (!prompt) return;
    setInputPrompt('');
    await executeAISceneSearch(prompt, currentVideoId);
  };

  const handleScenarioClick = async (scenarioText: string) => {
    await executeAISceneSearch(scenarioText, currentVideoId);
  };

  const handleSeekScene = (seconds: number, sceneNumber: number, title: string) => {
    requestSeek(seconds);
    showToast(`Jumped playback to Scene ${sceneNumber} (${title})`, 'info');
    onClose();
  };

  const matchedScenesForContext = currentVideoId
    ? aiSearchState.matchedScenes.filter((s) => s.videoId === currentVideoId)
    : aiSearchState.matchedScenes;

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
                <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-[#FF5500]/15 text-[#FF5500] border border-[#FF5500]/30 font-mono">
                  TopK Cloud
                </span>
              </div>
              <p className="text-[10px] text-[#6d717e]">Search and refine with natural language</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button type="button"
              onClick={clearAiConversation}
              className="flex items-center gap-1 px-2 py-1 rounded-md bg-[#181922] text-[#8e929e] hover:text-white text-[11px] cursor-pointer"
              title="Reset conversation"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
            <button type="button"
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
                  {currentVideoId ? `Scene Assistant (${currentVideoId})` : 'Visual Discovery Assistant'}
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
                        title: 'Coastal car driving wide scenic shots',
                        desc: 'Filter moments featuring car driving along coastal highway'
                      },
                      {
                        title: 'Vehicle exterior and motion',
                        desc: 'Filter car body profile and driving movements'
                      },
                      {
                        title: 'Wide aerial or ocean landscape',
                        desc: 'Cinematic wide and scenic overview angles'
                      },
                      {
                        title: 'Shorter clips (< 30 sec)',
                        desc: 'Highlight quick scenes under 30 seconds duration'
                      }
                    ]
                  : [
                      {
                        title: 'Red sports car on coastal road',
                        desc: '"Find the red sports car driving along the scenic coast"'
                      },
                      {
                        title: 'Keynote presenter speaking on stage',
                        desc: '"Find conference keynote speaker presenting to audience"'
                      },
                      {
                        title: 'Aerial ocean waves crashing on rocks',
                        desc: '"Find wide aerial footage of ocean waves crashing onto reefs"'
                      },
                      {
                        title: 'Sneakers in motion on street',
                        desc: '"Find sneakers in motion on city asphalt streets"'
                      }
                    ]
                ).map((scenario, i) => (
                  <button type="button"
                    key={i}
                    onClick={() => handleScenarioClick(scenario.title)}
                    className="w-full p-2.5 rounded-xl bg-[#13141a] hover:bg-[#1a1b22] border border-[#21232d] hover:border-[#FF5500]/50 transition-all text-left flex items-center justify-between group cursor-pointer"
                  >
                    <div className="pr-2 min-w-0">
                      <p className="font-medium text-white text-[12px] group-hover:text-[#FF5500] transition-colors truncate">
                        {scenario.title}
                      </p>
                      <p className="text-[10px] text-[#717585] mt-0.5 line-clamp-1">{scenario.desc}</p>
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
                    className={`max-w-[85%] rounded-2xl p-3 leading-relaxed text-[12px] ${
                      msg.sender === 'user'
                        ? 'bg-[#1e202b] text-white border border-[#2a2d3c]'
                        : 'bg-[#13141a] border border-[#22242f] text-[#cfd2de]'
                    }`}
                  >
                    <p>{msg.text}</p>

                    {msg.resultCount !== undefined && (
                      <div className="mt-2 pt-2 border-t border-[#1e202a] flex items-center gap-3 text-[10px] text-[#787c8c]">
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

              {/* Matched Scenes Quick Jump */}
              {matchedScenesForContext.length > 0 && (
                <div className="p-3 rounded-xl bg-[#131419] border border-[#222430] space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-semibold text-[#8e93a6] uppercase tracking-wider">
                    <span>Matched Scenes ({matchedScenesForContext.length})</span>
                    <span className="text-[#ff8a24] font-mono">Tap to jump</span>
                  </div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {matchedScenesForContext.map((scene) => (
                      <button type="button"
                        key={scene.id}
                        onClick={() => handleSeekScene(scene.startSeconds, scene.sceneNumber, scene.title)}
                        className="w-full text-left p-2 rounded-xl bg-[#171922] hover:bg-[#202330] border border-[#262838] transition-all cursor-pointer flex items-center justify-between"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="text-[10px] font-bold text-[#ff8a24] font-mono uppercase block">
                            Scene {scene.sceneNumber}: {scene.title}
                          </span>
                          <span className="text-[10px] text-[#717688] font-mono mt-0.5 block">
                            {scene.startTimeFormatted} – {scene.endTimeFormatted}
                          </span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-[#ff5500]/15 text-[#ff8a24] font-mono font-bold text-[10px]">
                          {scene.relevanceScore}%
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Refine results options */}
              {currentRefinements && currentRefinements.length > 0 && (
                <div className="space-y-1.5 pt-2">
                  <div className="text-[10px] font-semibold text-[#6e7280] uppercase tracking-wider">
                    Refine results
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {currentRefinements.map((ref, idx) => (
                      <button type="button"
                        key={idx}
                        onClick={() => applyRefinement(ref)}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#14151a] hover:bg-[#1d1f27] border border-[#22242f] text-[11px] text-[#cfd2de] active:scale-95 transition-all cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3 text-[#FF5500]" />
                        <span>{ref}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t border-[#181920] bg-[#0c0d10] relative z-10">
          <form onSubmit={handleSend} className="relative">
            <div className="ai-composer-box h-[44px] min-h-[44px] max-h-[44px] flex items-center w-full bg-[#14151a] ring-1 ring-[#242733] ring-inset focus-within:ring-[#3e4256] focus-within:bg-[#12141c] focus-within:shadow-[0_0_0_1px_rgba(62,66,86,0.55),0_4px_18px_rgba(0,0,0,0.22)] rounded-xl px-2.5 transition-all">
              <input
                type="text"
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                placeholder={
                  currentVideoId
                    ? `Ask about scenes in ${currentVideoId}...`
                    : "Ask AI to find a moment..."
                }
                className="ai-composer-input h-[44px] min-h-[44px] max-h-[44px] flex-1 bg-transparent px-1 text-[12px] text-white placeholder-[#5a5e6d] focus:outline-none leading-[44px]"
              />
              <button
                type="submit"
                disabled={!inputPrompt.trim() || aiSearchState.isSearching}
                className="ai-submit-btn w-[36px] h-[36px] min-w-[36px] min-h-[36px] max-w-[36px] max-h-[36px] p-0 rounded-xl bg-[#FF5500] text-white disabled:opacity-25 flex items-center justify-center shrink-0 cursor-pointer"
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
