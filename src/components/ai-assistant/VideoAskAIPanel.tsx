import React, { useState } from 'react';
import { Sparkles, ArrowRight, Play } from '../ui/icons';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';
import { SharedAskAIPanel, AIScenarioItem } from '../shared/SharedAskAIPanel';

interface VideoAskAIPanelProps {
  currentVideoId?: string;
  inDrawer?: boolean;
}

const VIDEO_DETAIL_SCENARIOS: AIScenarioItem[] = [
  {
    label: 'Coastal road driving',
    prompt: 'Find the car driving scene from the coastal shoot, preferably the wide scenic shots.'
  },
  {
    label: 'Dynamic motion & vehicle exterior',
    prompt: 'Show scenes with the car exterior and driving motions'
  },
  {
    label: 'Scenic ocean highway shots',
    prompt: 'Find wide scenic shots along the ocean highway'
  },
  {
    label: 'Clips under 30 seconds',
    prompt: 'Find shorter scenes under 30 seconds'
  }
];

const VIDEO_CATALOG_SCENARIOS: AIScenarioItem[] = [
  {
    label: 'Red sports car on coastal road',
    prompt: 'Find the red sports car driving along the scenic coastal road'
  },
  {
    label: 'Presenter speaking on stage',
    prompt: 'Find conference keynote speaker presenting to audience'
  },
  {
    label: 'Ocean waves crashing on cliffs',
    prompt: 'Find wide aerial footage of ocean waves crashing onto coastal cliffs'
  },
  {
    label: 'Sneakers in motion on street',
    prompt: 'Find sneakers in motion on city asphalt streets'
  }
];

export const VideoAskAIPanel: React.FC<VideoAskAIPanelProps> = ({
  currentVideoId,
  inDrawer = false
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const {
    aiMessages,
    aiSearchState,
    executeAISceneSearch,
    applyRefinement,
    currentInterpretedAttributes,
    currentRefinements,
    isAiPanelOpen,
    setIsAiPanelOpen,
    clearAiConversation,
    requestSeek
  } = useVideoLibrary();

  const { showToast } = useToast();
  const [inputPrompt, setInputPrompt] = useState('');

  const handleReferenceImageClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (file) {
        setInputPrompt(prev => prev ? `${prev} [frame: ${file.name}]` : `Find video scenes matching frame ${file.name}`);
      }
    };
    input.click();
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = inputPrompt.trim();
    if (!prompt) return;
    setInputPrompt('');
    await executeAISceneSearch(prompt, currentVideoId);
  };

  const handleSeekScene = (seconds: number, sceneNumber: number, title: string) => {
    requestSeek(seconds);
    showToast(`Jumped playback to Scene ${sceneNumber} (${title})`, 'info');
  };

  const matchedScenesForContext = currentVideoId
    ? aiSearchState.matchedScenes.filter(s => s.videoId === currentVideoId)
    : aiSearchState.matchedScenes;

  const matchedScenesSlot =
    matchedScenesForContext.length > 0 ? (
      <div className={`pt-2 border-t space-y-2 ${isLight ? 'border-[#e8e5df]' : 'border-[#141414]'}`}>
        <div className={`flex items-center justify-between text-[11px] px-1 font-semibold uppercase tracking-wider ${
          isLight ? 'text-[#525866]' : 'text-[#717688]'
        }`}>
          <span>Matched Scenes ({matchedScenesForContext.length})</span>
          <span className="text-[#717688] font-mono text-[10px]">Click to seek</span>
        </div>

        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
          {matchedScenesForContext.map(scene => (
            <button
              type="button"
              key={scene.id}
              onClick={() => handleSeekScene(scene.startSeconds, scene.sceneNumber, scene.title)}
              className={`w-full text-left p-2 rounded-xl border transition-all cursor-pointer group flex items-center justify-between ${
                isLight
                  ? 'bg-white hover:bg-[#faf8f5] border-[#e2e4ea] hover:border-[#ff5500]/60'
                  : 'bg-[#0e0e0e] hover:bg-[#141414] border-[#222222] hover:border-[#ff5500]/50'
              }`}
            >
              <div className="min-w-0 pr-2">
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-bold font-mono uppercase ${isLight ? 'text-[#121316]' : 'text-white'}`}>
                    Scene {scene.sceneNumber}
                  </span>
                  <span className={`text-[10px] truncate ${isLight ? 'text-[#525866]' : 'text-[#8a90a4]'}`}>
                    {scene.title}
                  </span>
                </div>
                <div className="text-[10px] text-[#717688] font-mono mt-0.5">
                  {scene.startTimeFormatted} – {scene.endTimeFormatted}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className={`px-2 py-0.5 rounded-md font-medium font-mono text-[10px] border ${
                  isLight
                    ? 'bg-[#f4f2ee] border-[#e2ded7] text-[#121316]'
                    : 'bg-[#1a1a1a] border-white/10 text-white/90'
                }`}>
                  {scene.relevanceScore}%
                </span>
                <Play className="w-3 h-3 text-[#717688] group-hover:text-[#ff5500] fill-current" />
              </div>
            </button>
          ))}
        </div>
      </div>
    ) : null;

  const interpretedAttributesSlot = currentInterpretedAttributes ? (
    <div className={`pt-2 border-t space-y-2 ${isLight ? 'border-[#e8e5df]' : 'border-[#141414]'}`}>
      <div className={`text-[11px] font-medium ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>Interpreted as</div>
      <div className="flex flex-wrap gap-1.5">
        {currentInterpretedAttributes.subjects?.map(sub => (
          <span
            key={sub}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] ${
              isLight ? 'bg-[#f4f2ee] border-[#e2e4ea] text-[#121316]' : 'bg-[#101010] border-[#222222] text-[#9ea3b8]'
            }`}
          >
            <span className="capitalize">{sub}</span>
          </span>
        ))}
        {currentInterpretedAttributes.shotTypes?.map(shot => (
          <span
            key={shot}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] ${
              isLight ? 'bg-[#f4f2ee] border-[#e2e4ea] text-[#121316]' : 'bg-[#101010] border-[#222222] text-[#9ea3b8]'
            }`}
          >
            <span className="capitalize">{shot}</span>
          </span>
        ))}
      </div>
    </div>
  ) : null;

  const refinementsSlot =
    currentRefinements && currentRefinements.length > 0 ? (
      <div className={`pt-2 border-t space-y-2 ${isLight ? 'border-[#e8e5df]' : 'border-[#141414]'}`}>
        <div className={`text-[11px] font-medium ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>Refine scene results</div>
        <div className="space-y-1.5">
          {currentRefinements.map((ref, idx) => (
            <button
              type="button"
              key={idx}
              onClick={() => applyRefinement(ref)}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer group ${
                isLight
                  ? 'bg-[#faf8f5] hover:bg-[#fff4ec] border-[#e2e4ea] hover:border-[#ffd7bd]'
                  : 'bg-[#0e0e0e] hover:bg-[#1c1511] border-[#222222] hover:border-[#FF5500]/40'
              }`}
            >
              <div className={`flex items-center gap-2 ${isLight ? 'text-[#121316] group-hover:text-[#ff5500]' : 'text-[#9ea3b8] group-hover:text-white'}`}>
                <Sparkles className="w-3.5 h-3.5 text-[#FF5500] shrink-0" />
                <span className="text-[11px] line-clamp-1">{ref}</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-[#717688] group-hover:text-[#FF5500] group-hover:translate-x-0.5 transition-all shrink-0 ml-1.5" />
            </button>
          ))}
        </div>
      </div>
    ) : null;

  return (
    <SharedAskAIPanel
      isOpen={isAiPanelOpen}
      onClose={() => setIsAiPanelOpen(false)}
      onClearConversation={clearAiConversation}
      resetTitle="Reset conversation & timeline markers"
      inDrawer={inDrawer}
      welcomeTitle={currentVideoId ? `Scene Retrieval for ${currentVideoId}` : 'Multimodal Video Discovery'}
      welcomeDescription={
        currentVideoId
          ? 'Ask natural language queries to pinpoint exact moments in this video. TopK searches 512-dim multimodal vectors and BM25 keywords.'
          : 'Search moments, camera actions, or subjects across all catalog videos using TopK Cloud neural vector embeddings.'
      }
      scenariosHeading={currentVideoId ? 'Try asking for moments in this video' : 'Try natural language queries'}
      scenarios={currentVideoId ? VIDEO_DETAIL_SCENARIOS : VIDEO_CATALOG_SCENARIOS}
      onScenarioClick={prompt => executeAISceneSearch(prompt, currentVideoId)}
      messages={aiMessages}
      matchedScenesSlot={matchedScenesSlot}
      interpretedAttributesSlot={interpretedAttributesSlot}
      refinementsSlot={refinementsSlot}
      inputPrompt={inputPrompt}
      onInputChange={setInputPrompt}
      onSend={handleSend}
      inputPlaceholder={
        currentVideoId ? `Ask about scenes in ${currentVideoId}...` : 'Ask AI to find a moment or action...'
      }
      isSendDisabled={!inputPrompt.trim() || aiSearchState.isSearching}
      referenceImageTitle="Attach files"
      onReferenceImageClick={handleReferenceImageClick}
    />
  );
};
