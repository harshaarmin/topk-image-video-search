import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Plus,
  X,
  ArrowRight,
  Image as ImageIcon,
  ArrowUpRight,
  Sliders,
  User,
  Clock,
  Film
} from 'lucide-react';
import { useVideoLibrary } from '../../context/VideoLibraryContext';

interface VideoAskAIPanelProps {
  currentVideoId?: string;
}

export const VideoAskAIPanel: React.FC<VideoAskAIPanelProps> = ({ currentVideoId }) => {
  const {
    aiMessages,
    executeVideoSearch,
    applyRefinement,
    currentInterpretedAttributes,
    currentRefinements,
    isAiPanelOpen,
    setIsAiPanelOpen,
    clearAiConversation
  } = useVideoLibrary();

  const [inputPrompt, setInputPrompt] = useState('');

  // Solid 360px default width across both Image and Video sections
  const [panelWidth, setPanelWidth] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('topk_ai_panel_width');
      if (saved) {
        const val = parseInt(saved, 10);
        if (!isNaN(val) && val >= 340 && val <= 650) {
          return val;
        }
      }
    } catch (e) {}
    return 360;
  });
  const [isResizing, setIsResizing] = useState(false);
  const isDraggingRef = useRef(false);

  // Dragging event listeners for resizing width
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const newWidth = window.innerWidth - e.clientX;
      const minW = 340;
      const maxW = Math.min(650, Math.round(window.innerWidth * 0.5));
      if (newWidth >= minW && newWidth <= maxW) {
        setPanelWidth(newWidth);
        localStorage.setItem('topk_ai_panel_width', String(newWidth));
      }
    };

    const handleMouseUp = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        setIsResizing(false);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };

    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const startResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingRef.current = true;
    setIsResizing(true);
    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';
  };

  if (!isAiPanelOpen) {
    return null;
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim()) return;
    executeVideoSearch(inputPrompt, true);
    setInputPrompt('');
  };

  return (
    <aside
      style={{ width: `${panelWidth}px`, minWidth: `${panelWidth}px`, maxWidth: `${panelWidth}px` }}
      className={`shrink-0 bg-[#0e0f13] border-l border-[#1a1b20] h-full flex flex-col text-[12px] relative overflow-hidden transition-[width] ${
        isResizing ? 'transition-none select-none' : 'duration-75'
      }`}
    >
      {/* Dynamic Drag Handle on Left Edge for Resizing Width - matching AskAIPanel */}
      <div
        onMouseDown={startResizing}
        className={`absolute left-0 top-0 bottom-0 w-2.5 cursor-ew-resize z-30 transition-all group flex items-center justify-center ${
          isResizing ? 'bg-[#FF5500] shadow-[0_0_12px_rgba(255,85,0,0.8)]' : 'hover:bg-[#FF5500]/40'
        }`}
        title="Drag left/right to resize Ask AI width"
      >
        <div className="w-1 h-8 rounded-full bg-white/20 group-hover:bg-[#FF5500] transition-colors" />
      </div>

      {/* Signature TopK Geometric Pattern & Warm Brand Orange Ambient Glow */}
      <div className="absolute top-0 right-0 pointer-events-none select-none z-0 overflow-hidden w-52 h-40">
        <div
          className="absolute -top-10 -right-10 w-48 h-48 rounded-full blur-2xl opacity-25"
          style={{ background: 'radial-gradient(circle, #FF5500 0%, #ff7700 40%, transparent 70%)' }}
        />

        {/* Staggered Geometric Pixel Squares in TopK Brand Orange Palette */}
        <svg
          className="absolute top-2 right-2 w-36 h-28 opacity-40"
          viewBox="0 0 140 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Row 0 */}
          <rect x="90" y="2" width="10" height="10" rx="1.5" fill="#4d2417" opacity="0.4" />
          <rect x="104" y="2" width="10" height="10" rx="1.5" fill="#7d3419" opacity="0.5" />
          <rect x="118" y="2" width="10" height="10" rx="1.5" fill="#b3471c" opacity="0.6" />
          {/* Row 1 */}
          <rect x="76" y="16" width="10" height="10" rx="1.5" fill="#3b1b11" opacity="0.3" />
          <rect x="90" y="16" width="10" height="10" rx="1.5" fill="#662914" opacity="0.45" />
          <rect x="104" y="16" width="10" height="10" rx="1.5" fill="#a83f19" opacity="0.6" />
          <rect x="118" y="16" width="10" height="10" rx="1.5" fill="#FF5500" opacity="0.8" />
          {/* Row 2 */}
          <rect x="62" y="30" width="10" height="10" rx="1.5" fill="#3b1b11" opacity="0.25" />
          <rect x="76" y="30" width="10" height="10" rx="1.5" fill="#52200f" opacity="0.4" />
          <rect x="90" y="30" width="10" height="10" rx="1.5" fill="#8c3414" opacity="0.55" />
          <rect x="104" y="30" width="10" height="10" rx="1.5" fill="#cc4616" opacity="0.7" />
          {/* Row 3 */}
          <rect x="76" y="44" width="10" height="10" rx="1.5" fill="#4a1c0d" opacity="0.3" />
          <rect x="90" y="44" width="10" height="10" rx="1.5" fill="#752b11" opacity="0.45" />
          <rect x="104" y="44" width="10" height="10" rx="1.5" fill="#b03e14" opacity="0.55" />
          {/* Row 4 */}
          <rect x="90" y="58" width="10" height="10" rx="1.5" fill="#4a1c0d" opacity="0.25" />
          <rect x="104" y="58" width="10" height="10" rx="1.5" fill="#752b11" opacity="0.35" />
        </svg>
      </div>

      {/* AI Panel Header - Exact match with AskAIPanel */}
      <div className="p-4 border-b border-[#181920] flex items-center justify-between relative z-10">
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
            <p className="text-[11px] text-[#717686] mt-0.5">
              {currentVideoId ? `Scene retrieval for ${currentVideoId}` : 'Search and refine with natural language'}
            </p>
          </div>
        </div>

        {/* Header Action Buttons (+ and x) */}
        <div className="flex items-center gap-1.5 text-[#717584]">
          <button
            onClick={clearAiConversation}
            className="w-6 h-6 flex items-center justify-center rounded-md bg-[#16171d]/90 hover:bg-[#20222b] border border-[#262836] hover:text-white transition-colors cursor-pointer"
            title="New conversation"
          >
            <Plus className="w-3 h-3" />
          </button>
          <button
            onClick={() => setIsAiPanelOpen(false)}
            className="w-6 h-6 flex items-center justify-center rounded-md bg-[#16171d]/90 hover:bg-[#20222b] border border-[#262836] hover:text-white transition-colors cursor-pointer"
            title="Close panel"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Conversation or Empty Welcome State */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10">
        {aiMessages.length === 0 ? (
          <div className="py-3 space-y-4">
            {/* Visual Welcome Card with TopK Orange Branding */}
            <div className="p-4 rounded-xl bg-[#14151a] border border-[#22242f] relative overflow-hidden text-center space-y-2 shadow-xs">
              <div className="w-11 h-11 mx-auto rounded-xl bg-gradient-to-tr from-[#FF5500]/25 to-[#ff7700]/20 border border-[#FF5500]/40 flex items-center justify-center text-white shadow-lg shadow-orange-500/15">
                <Sparkles className="w-5 h-5 text-[#FF5500] fill-[#FF5500] animate-pulse" />
              </div>
              <h3 className="font-semibold text-white text-[13px] tracking-tight">
                {currentVideoId ? 'Temporal Scene Assistant' : 'Visual Discovery Assistant'}
              </h3>
              <p className="text-[11px] text-[#8e92a0] leading-relaxed">
                {currentVideoId
                  ? `Describe a video moment, action, or camera angle. TopK maps 512-dim vectors to identify the exact scenes in milliseconds.`
                  : "Describe what you're looking for and I'll retrieve matching visual assets from your library using vector similarity."}
              </p>
            </div>

            {/* Clickable Example Scenarios */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-[#6e7280] uppercase tracking-wider px-1">
                {currentVideoId ? 'Try a scene search' : 'Try a search scenario'}
              </div>
              {(currentVideoId
                ? [
                    {
                      label: 'Coastal car driving',
                      prompt: 'Find the car driving scene from the coastal shoot, preferably the wide scenic shots.'
                    },
                    {
                      label: 'Car exterior & close-up',
                      prompt: 'Show scenes with the car exterior and driving motions'
                    },
                    {
                      label: 'Only wide scenic shots',
                      prompt: 'Find wide scenic shots along the ocean highway'
                    },
                    {
                      label: 'Shorter clips (< 1 min)',
                      prompt: 'Find shorter scenes under 1 minute'
                    }
                  ]
                : [
                    {
                      label: 'Red sports car on coastal road',
                      prompt: 'Find the red sports car driving along the scenic coastal road',
                      tag: 'Automotive'
                    },
                    {
                      label: 'Red sneakers in motion on street',
                      prompt: 'Find sneakers in motion on city asphalt streets',
                      tag: 'Footwear'
                    },
                    {
                      label: 'Fashion model in black dress',
                      prompt: 'Find contemporary fashion model showcase in studio lighting',
                      tag: 'Fashion'
                    },
                    {
                      label: 'Aerial ocean waves crashing on rocks',
                      prompt: 'Find wide aerial footage of ocean waves crashing onto coastal cliffs',
                      tag: 'Nature'
                    },
                    {
                      label: 'Keynote presenter speaking on stage',
                      prompt: 'Find conference keynote speaker presenting to audience',
                      tag: 'Business'
                    }
                  ]
              ).map((item) => (
                <button
                  key={item.label}
                  onClick={() => executeVideoSearch(item.prompt, true)}
                  className="w-full text-left p-2.5 rounded-xl bg-[#131418] hover:bg-[#1c1613] border border-[#20222a] hover:border-[#FF5500]/40 text-[11px] transition-all cursor-pointer group flex items-center justify-between"
                >
                  <div>
                    <span className="font-medium text-[#d4d7e2] group-hover:text-white block">
                      {item.label}
                    </span>
                    <span className="text-[#6d7180] text-[10.5px] line-clamp-1 italic mt-0.5">
                      "{item.prompt}"
                    </span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#5e6270] group-hover:text-[#FF5500] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-2" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Conversation message bubbles */}
            {aiMessages.map((msg, i) => (
              <div
                key={msg.id || i}
                className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'assistant' && (
                  <div className="w-6 h-6 rounded-lg bg-[#1f1612] border border-[#FF5500]/40 text-[#FF5500] flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                    <Sparkles className="w-3.5 h-3.5 fill-[#FF5500]" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-xl p-3 text-[11.5px] leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#181922] border border-[#292c3a] text-white shadow-xs'
                      : 'bg-[#131419] border border-[#20222c] text-[#d6d9e4]'
                  }`}
                >
                  <p>{msg.text}</p>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-6 h-6 rounded-lg bg-[#222533] border border-[#34384b] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {/* Interpreted Attributes */}
            {currentInterpretedAttributes && (
              <div className="pt-2 border-t border-[#181920] space-y-2">
                <div className="text-[11px] font-medium text-[#7d8190]">Interpreted Attributes</div>
                <div className="flex flex-wrap gap-1.5">
                  {currentInterpretedAttributes.subjects?.map((sub) => (
                    <span
                      key={sub}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#16171d] border border-[#252836] text-[#d4d7e1] text-[11px]"
                    >
                      <span className="capitalize">{sub}</span>
                    </span>
                  ))}
                  {currentInterpretedAttributes.shotTypes?.map((shot) => (
                    <span
                      key={shot}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#16171d] border border-[#252836] text-[#d4d7e1] text-[11px]"
                    >
                      <span className="capitalize">{shot}</span>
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
                  {currentRefinements.map((ref, idx) => (
                    <button
                      key={idx}
                      onClick={() => applyRefinement(ref)}
                      className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#14151a] hover:bg-[#1c1511] border border-[#22242f] hover:border-[#FF5500]/40 text-left transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5 text-[#d0d3de] group-hover:text-white">
                        <Sparkles className="w-3.5 h-3.5 text-[#FF5500]" />
                        <span className="text-[11px]">{ref}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#646875] group-hover:text-[#FF5500] group-hover:translate-x-0.5 transition-all" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* AI Composer Bottom Input - Exact match with AskAIPanel */}
      <div className="p-3 border-t border-[#181920] bg-[#0c0d10] relative z-10">
        <form onSubmit={handleSend} className="relative">
          <div className="flex items-center w-full bg-[#14151a] border border-[#242733] focus-within:border-[#FF5500]/60 focus-within:shadow-[0_0_16px_rgba(255,85,0,0.18)] rounded-xl pr-2 transition-all shadow-xs">
            <input
              type="text"
              value={inputPrompt}
              onChange={e => setInputPrompt(e.target.value)}
              placeholder="Describe what you're looking for or refine scenes..."
              className="w-full bg-transparent px-3 py-3 text-[12px] text-white placeholder-[#5a5e6d] focus:outline-none"
            />

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                className="p-1 text-[#666a78] hover:text-white transition-colors cursor-pointer"
                title="Add reference image or frame"
              >
                <ImageIcon className="w-3.5 h-3.5" />
              </button>

              <button
                type="submit"
                disabled={!inputPrompt.trim()}
                className="w-7 h-7 rounded-lg bg-[#FF5500] text-white hover:bg-[#ff6a1a] disabled:opacity-25 disabled:hover:bg-[#FF5500] flex items-center justify-center transition-all cursor-pointer shadow-xs"
                title="Send query"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </aside>
  );
};
