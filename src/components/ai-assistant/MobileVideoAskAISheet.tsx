import React, { useState } from 'react';
import { Sparkles, ArrowRight } from '../ui/icons';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';
import { SharedMobileAskAISheet } from '../shared/SharedMobileAskAISheet';
import { AIScenarioItem } from '../shared/SharedAskAIPanel';

interface MobileVideoAskAISheetProps {
  isOpen: boolean;
  onClose: () => void;
  currentVideoId?: string;
}

const MOBILE_VIDEO_DETAIL_SCENARIOS: AIScenarioItem[] = [
  {
    label: 'Coastal car driving wide scenic shots',
    prompt: 'Coastal car driving wide scenic shots',
    preview: 'Filter moments featuring car driving along coastal highway'
  },
  {
    label: 'Vehicle exterior and motion',
    prompt: 'Vehicle exterior and motion',
    preview: 'Filter car body profile and driving movements'
  },
  {
    label: 'Wide aerial or ocean landscape',
    prompt: 'Wide aerial or ocean landscape',
    preview: 'Cinematic wide and scenic overview angles'
  },
  {
    label: 'Shorter clips (< 30 sec)',
    prompt: 'Shorter clips (< 30 sec)',
    preview: 'Highlight quick scenes under 30 seconds duration'
  }
];

const MOBILE_VIDEO_CATALOG_SCENARIOS: AIScenarioItem[] = [
  {
    label: 'Red sports car on coastal road',
    prompt: 'Find the red sports car driving along the scenic coast'
  },
  {
    label: 'Keynote presenter speaking on stage',
    prompt: 'Find conference keynote speaker presenting to audience'
  },
  {
    label: 'Aerial ocean waves crashing on rocks',
    prompt: 'Find wide aerial footage of ocean waves crashing onto reefs'
  },
  {
    label: 'Sneakers in motion on street',
    prompt: 'Find sneakers in motion on city asphalt streets'
  }
];

export const MobileVideoAskAISheet: React.FC<MobileVideoAskAISheetProps> = ({
  isOpen,
  onClose,
  currentVideoId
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
    onClose();
  };

  const matchedScenesForContext = currentVideoId
    ? aiSearchState.matchedScenes.filter(s => s.videoId === currentVideoId)
    : aiSearchState.matchedScenes;

  const matchedScenesSlot =
    matchedScenesForContext.length > 0 ? (
      <div className={`p-3 rounded-xl border space-y-2 ${
        isLight ? 'bg-white border-[#e2e4ea]' : 'bg-[#0e0e0e] border-[#222222]'
      }`}>
        <div className={`flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider ${
          isLight ? 'text-[#525866]' : 'text-[#717688]'
        }`}>
          <span>Matched Scenes ({matchedScenesForContext.length})</span>
          <span className="text-[#717688] font-mono">Tap to jump</span>
        </div>
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {matchedScenesForContext.map(scene => (
            <button
              type="button"
              key={scene.id}
              onClick={() => handleSeekScene(scene.startSeconds, scene.sceneNumber, scene.title)}
              className={`w-full text-left p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                isLight
                  ? 'bg-[#f8f6f2] hover:bg-white border-[#e2e4ea]'
                  : 'bg-[#121212] hover:bg-[#1f1f1f] border-[#262626]'
              }`}
            >
              <div className="min-w-0 pr-2">
                <span className={`text-[10px] font-bold font-mono uppercase block ${isLight ? 'text-[#121316]' : 'text-white'}`}>
                  Scene {scene.sceneNumber}: {scene.title}
                </span>
                <span className="text-[10px] text-[#717688] font-mono mt-0.5 block">
                  {scene.startTimeFormatted} – {scene.endTimeFormatted}
                </span>
              </div>
              <span className={`px-2 py-0.5 rounded-md font-mono font-medium text-[10px] border ${
                isLight ? 'bg-white border-[#e2ded7] text-[#121316]' : 'bg-[#1a1a1a] border-white/10 text-white/90'
              }`}>
                {scene.relevanceScore}%
              </span>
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
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] ${
              isLight ? 'bg-[#f4f2ee] border-[#e2e4ea] text-[#121316]' : 'bg-[#101010] border-[#222222] text-[#9ea3b8]'
            }`}
          >
            <span className="capitalize">{sub}</span>
          </span>
        ))}
        {currentInterpretedAttributes.shotTypes?.map(shot => (
          <span
            key={shot}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] ${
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
        <div className={`text-[11px] font-medium ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>Refine results</div>
        <div className="space-y-1.5">
          {currentRefinements.map((ref, idx) => (
            <button
              type="button"
              key={idx}
              onClick={() => applyRefinement(ref)}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                isLight
                  ? 'bg-[#faf8f5] hover:bg-[#fff4ec] border-[#e2e4ea] hover:border-[#ffd7bd]'
                  : 'bg-[#0e0e0e] hover:bg-[#1c1511] border-[#222222] hover:border-[#FF5500]/40'
              }`}
            >
              <div className={`flex items-center gap-2 ${isLight ? 'text-[#121316]' : 'text-[#9ea3b8]'}`}>
                <Sparkles className="w-3.5 h-3.5 text-[#FF5500] shrink-0" />
                <span className="text-[11px]">{ref}</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-[#717688]" />
            </button>
          ))}
        </div>
      </div>
    ) : null;

  return (
    <SharedMobileAskAISheet
      isOpen={isOpen}
      onClose={onClose}
      onClearConversation={clearAiConversation}
      welcomeTitle={currentVideoId ? `Scene Assistant (${currentVideoId})` : 'Visual Discovery Assistant'}
      welcomeDescription={
        currentVideoId
          ? 'Describe a moment or camera angle. TopK pinpoints indexed scene vectors on the timeline.'
          : "Describe what you're looking for to retrieve matching video assets using vector similarity."
      }
      scenariosHeading={currentVideoId ? 'Try a scene search' : 'Try a search scenario'}
      scenarios={currentVideoId ? MOBILE_VIDEO_DETAIL_SCENARIOS : MOBILE_VIDEO_CATALOG_SCENARIOS}
      onScenarioClick={prompt => executeAISceneSearch(prompt, currentVideoId)}
      messages={aiMessages}
      matchedScenesSlot={matchedScenesSlot}
      interpretedAttributesSlot={interpretedAttributesSlot}
      refinementsSlot={refinementsSlot}
      inputPrompt={inputPrompt}
      onInputChange={setInputPrompt}
      onSend={handleSend}
      inputPlaceholder={
        currentVideoId ? `Ask about scenes in ${currentVideoId}...` : 'Ask AI to find a moment...'
      }
      isSendDisabled={!inputPrompt.trim() || aiSearchState.isSearching}
      onReferenceImageClick={handleReferenceImageClick}
    />
  );
};
