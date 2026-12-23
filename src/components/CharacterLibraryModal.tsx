import React, { useState } from 'react';
import { User, X, Check, Sparkles, Smile, Shield, ShoppingBag, Eye, Wand2 } from 'lucide-react';
import {
  CHARACTER_PRESETS,
  CHARACTER_OUTFITS,
  CHARACTER_HEADWEAR,
  CHARACTER_PROPS,
  CHARACTER_EMOTIONS,
  CHARACTER_ACTIONS,
  CharacterPreset,
} from '../lib/characterLibrary';

interface CharacterLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCharacter: (promptInstruction: string) => void;
  currentStyle?: string;
}

export const CharacterLibraryModal: React.FC<CharacterLibraryModalProps> = ({
  isOpen,
  onClose,
  onSelectCharacter,
  currentStyle = '3d-cartoon',
}) => {
  const [selectedPreset, setSelectedPreset] = useState<CharacterPreset>(CHARACTER_PRESETS[0]);
  const [outfit, setOutfit] = useState<string>(CHARACTER_PRESETS[0].defaultOutfit);
  const [headwear, setHeadwear] = useState<string>(CHARACTER_PRESETS[0].defaultHeadwear);
  const [prop, setProp] = useState<string>(CHARACTER_PRESETS[0].defaultProp);
  const [emotion, setEmotion] = useState<string>(CHARACTER_PRESETS[0].defaultEmotion);
  const [action, setAction] = useState<string>('talk');

  if (!isOpen) return null;

  const handleApply = () => {
    const instruction = `[Character: ${selectedPreset.name}, Body: ${selectedPreset.bodyType}, Outfit: ${outfit}, Headwear: ${headwear}, Prop: ${prop}, Emotion: ${emotion}, Action: ${action}]`;
    onSelectCharacter(instruction);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-[#09090b] border border-zinc-800 rounded-2xl shadow-2xl shadow-black overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 bg-[#121216] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white">
              <User size={15} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-typewriter">
                Character System &amp; Studio Cast
              </h3>
              <p className="text-[10px] text-zinc-400 font-mono-code">
                Select an anatomical character preset and customize outfit, emotion, and props.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition"
          >
            <X size={15} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4 overflow-y-auto">
          {/* Preset Selector */}
          <div>
            <label className="text-[11px] font-bold text-zinc-200 block mb-2 font-typewriter uppercase tracking-wide">
              1. Choose Character Preset
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CHARACTER_PRESETS.map((preset) => {
                const isSelected = selectedPreset.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setSelectedPreset(preset);
                      setOutfit(preset.defaultOutfit);
                      setHeadwear(preset.defaultHeadwear);
                      setProp(preset.defaultProp);
                      setEmotion(preset.defaultEmotion);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                      isSelected
                        ? 'bg-zinc-900 border-white text-white shadow-sm ring-1 ring-white/50'
                        : 'bg-[#121216] border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-bold text-white font-typewriter truncate">{preset.name}</span>
                        {isSelected && <Check size={11} className="text-white" />}
                      </div>
                      <p className="text-[9px] text-zinc-400 font-mono-code line-clamp-2">
                        {preset.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Knobs: Outfit, Headwear, Prop, Emotion, Action */}
          <div className="p-3.5 rounded-xl bg-[#121216] border border-zinc-800 space-y-3">
            <label className="text-[11px] font-bold text-zinc-200 block font-typewriter uppercase tracking-wide">
              2. Customize Character Appearance &amp; Gesture
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {/* Outfit */}
              <div>
                <label className="text-[10px] text-zinc-400 block mb-1 font-mono-code">Outfit:</label>
                <select
                  value={outfit}
                  onChange={(e) => setOutfit(e.target.value)}
                  className="w-full bg-[#09090b] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-typewriter focus:outline-none focus:border-zinc-500"
                >
                  {CHARACTER_OUTFITS.map((o) => (
                    <option key={o.id} value={o.id}>{o.label}</option>
                  ))}
                </select>
              </div>

              {/* Headwear */}
              <div>
                <label className="text-[10px] text-zinc-400 block mb-1 font-mono-code">Headwear:</label>
                <select
                  value={headwear}
                  onChange={(e) => setHeadwear(e.target.value)}
                  className="w-full bg-[#09090b] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-typewriter focus:outline-none focus:border-zinc-500"
                >
                  {CHARACTER_HEADWEAR.map((h) => (
                    <option key={h.id} value={h.id}>{h.label}</option>
                  ))}
                </select>
              </div>

              {/* Hand Prop */}
              <div>
                <label className="text-[10px] text-zinc-400 block mb-1 font-mono-code">Hand Prop:</label>
                <select
                  value={prop}
                  onChange={(e) => setProp(e.target.value)}
                  className="w-full bg-[#09090b] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-typewriter focus:outline-none focus:border-zinc-500"
                >
                  {CHARACTER_PROPS.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </div>

              {/* Emotion */}
              <div>
                <label className="text-[10px] text-zinc-400 block mb-1 font-mono-code">Facial Emotion:</label>
                <select
                  value={emotion}
                  onChange={(e) => setEmotion(e.target.value)}
                  className="w-full bg-[#09090b] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-typewriter focus:outline-none focus:border-zinc-500"
                >
                  {CHARACTER_EMOTIONS.map((em) => (
                    <option key={em.id} value={em.id}>{em.label}</option>
                  ))}
                </select>
              </div>

              {/* Action / Animation */}
              <div>
                <label className="text-[10px] text-zinc-400 block mb-1 font-mono-code">Action Pose:</label>
                <select
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                  className="w-full bg-[#09090b] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-typewriter focus:outline-none focus:border-zinc-500"
                >
                  {CHARACTER_ACTIONS.map((a) => (
                    <option key={a.id} value={a.id}>{a.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Generated Directive Preview */}
            <div className="pt-2 text-[10px] font-mono-code text-zinc-400 bg-[#09090b] p-2 rounded-lg border border-zinc-800/80">
              <span className="text-zinc-500">Directive:</span>{' '}
              <span className="text-zinc-200">
                [Character: {selectedPreset.name}, Body: {selectedPreset.bodyType}, Outfit: {outfit}, Headwear: {headwear}, Prop: {prop}, Emotion: {emotion}, Action: {action}]
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-zinc-800 bg-[#121216] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-zinc-400 hover:text-white transition font-typewriter"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-white text-zinc-950 rounded-xl hover:bg-zinc-200 transition font-typewriter uppercase tracking-wide cursor-pointer"
          >
            <Check size={13} />
            Insert Character
          </button>
        </div>
      </div>
    </div>
  );
};
