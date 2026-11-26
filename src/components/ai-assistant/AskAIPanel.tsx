import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Image as ImageIcon,
  UserX,
  Calendar,
  Maximize,
  Sliders
} from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { RefinementOption } from '../../types';
import { SharedAskAIPanel, AIScenarioItem } from '../shared/SharedAskAIPanel';

interface AskAIPanelProps {
  inDrawer?: boolean;
}

const IMAGE_SCENARIOS: AIScenarioItem[] = [
  {
    label: 'Red sneakers on white background',
    prompt: 'red sneakers on a white background, studio shots only'
  },
  {
    label: 'Black jackets photographed outdoors',
    prompt: 'Show black jackets photographed outdoors'
  },
  {
    label: 'Brown leather handbags with neutral backdrop',
    prompt: 'Find brown leather handbags with a neutral background'
  },
  {
    label: 'Editorial portraits with natural window light',
    prompt: 'Find portraits with natural window light and a neutral background'
  },
  {
    label: 'Aerial modern coastal architecture',
    prompt: 'Show aerial images of modern coastal buildings'
  },
  {
    label: 'Candid urban lifestyle photography',
    prompt: 'Show authentic candid urban lifestyle in golden hour light'
  }
];

export const AskAIPanel: React.FC<AskAIPanelProps> = ({ inDrawer = false }) => {
  const {
    aiMessages,
    executeAISearch,
    applyRefinement,
    currentInterpretedAttributes,
    currentRefinements,
    isAiPanelOpen,
    setIsAiPanelOpen,
    clearAiConversation,
    removeFilterChip
  } = useLibrary();

  const [inputPrompt, setInputPrompt] = useState('');

  const handleReferenceImageClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (file) {
        setInputPrompt(prev => prev ? `${prev} [similar to ${file.name}]` : `Find assets visually similar to ${file.name}`);
      }
    };
    input.click();
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim()) return;
    executeAISearch(inputPrompt);
    setInputPrompt('');
  };

  const getRefinementIcon = (name: RefinementOption['iconName']) => {
    switch (name) {
      case 'image':
        return <ImageIcon className="w-3.5 h-3.5 text-[#717688]" />;
      case 'user-x':
        return <UserX className="w-3.5 h-3.5 text-[#717688]" />;
      case 'calendar':
        return <Calendar className="w-3.5 h-3.5 text-[#717688]" />;
      case 'maximize':
        return <Maximize className="w-3.5 h-3.5 text-[#717688]" />;
      case 'sliders':
        return <Sliders className="w-3.5 h-3.5 text-[#717688]" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 text-[#FF5500]" />;
    }
  };

  const interpretedAttributesSlot = currentInterpretedAttributes ? (
    <div className="pt-2 border-t border-[#181920] space-y-2">
      <div className="text-[11px] font-medium text-[#717688]">Interpreted as</div>
      <div className="flex flex-wrap gap-1.5">
        {currentInterpretedAttributes.subject?.map(s => (
          <span
            key={s}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#16171d] border border-[#252836] text-[#9ea3b8] text-[11px]"
          >
            <span className="capitalize">{s}</span>
            <button
              type="button"
              onClick={() => removeFilterChip(s)}
              className="text-[#717688] hover:text-white cursor-pointer"
            >
              ×
            </button>
          </span>
        ))}

        {currentInterpretedAttributes.dominantColor?.map(c => (
          <span
            key={c}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1e1511] border border-[#FF5500]/30 text-[#ff8f59] text-[11px]"
          >
            <span className="capitalize">{c}</span>
            <button
              type="button"
              onClick={() => removeFilterChip(c)}
              className="text-[#8a4a2b] hover:text-white cursor-pointer"
            >
              ×
            </button>
          </span>
        ))}

        {currentInterpretedAttributes.background?.map(b => (
          <span
            key={b}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#16171d] border border-[#252836] text-[#9ea3b8] text-[11px]"
          >
            <span className="capitalize">{b}</span>
            <button
              type="button"
              onClick={() => removeFilterChip(b)}
              className="text-[#717688] hover:text-white cursor-pointer"
            >
              ×
            </button>
          </span>
        ))}

        {currentInterpretedAttributes.photographyStyle?.map(p => (
          <span
            key={p}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#16171d] border border-[#252836] text-[#9ea3b8] text-[11px]"
          >
            <span className="capitalize">{p}</span>
            <button
              type="button"
              onClick={() => removeFilterChip(p)}
              className="text-[#717688] hover:text-white cursor-pointer"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  ) : null;

  const refinementsSlot =
    currentRefinements && currentRefinements.length > 0 ? (
      <div className="pt-2 border-t border-[#181920] space-y-2">
        <div className="text-[11px] font-medium text-[#717688]">Refine results</div>
        <div className="space-y-1.5">
          {currentRefinements.map(ref => (
            <button
              type="button"
              key={ref.id}
              onClick={() => applyRefinement(ref)}
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#14151a] hover:bg-[#1c1511] border border-[#22242f] hover:border-[#FF5500]/40 text-left transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2.5 text-[#9ea3b8] group-hover:text-white">
                {getRefinementIcon(ref.iconName)}
                <span className="text-[11px]">{ref.label}</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-[#717688] group-hover:text-[#FF5500] group-hover:translate-x-0.5 transition-all" />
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
      resetTitle="New conversation"
      inDrawer={inDrawer}
      welcomeTitle="Visual Discovery Assistant"
      welcomeDescription="Describe what you're looking for and I'll retrieve matching visual assets from your library using vector similarity."
      scenariosHeading="Try a search scenario"
      scenarios={IMAGE_SCENARIOS}
      onScenarioClick={prompt => executeAISearch(prompt)}
      messages={aiMessages}
      interpretedAttributesSlot={interpretedAttributesSlot}
      refinementsSlot={refinementsSlot}
      inputPrompt={inputPrompt}
      onInputChange={setInputPrompt}
      onSend={handleSend}
      inputPlaceholder="Describe what you're looking for or refine results..."
      isSendDisabled={!inputPrompt.trim()}
      referenceImageTitle="Add reference image"
      onReferenceImageClick={handleReferenceImageClick}
    />
  );
};
