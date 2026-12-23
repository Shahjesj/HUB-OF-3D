/**
 * Animera Character System & Library
 * Provides standardized character templates, body presets, outfits, props, and emotions
 * for 3D Cartoon (Rick's Clips), 3D Informational (Zack D Films), 2D Vector, and Pixel Art styles.
 */

export interface CharacterPreset {
  id: string;
  name: string;
  style: '3d-cartoon' | '3d-informational' | '2d-animation' | 'flat-vector' | 'pixel-art' | 'stickman';
  bodyType: 'egg' | 'chibi' | 'humanoid' | 'stick' | 'pixel';
  description: string;
  defaultOutfit: string;
  defaultHeadwear: string;
  defaultProp: string;
  defaultEmotion: string;
  previewColor: string;
}

export const CHARACTER_PRESETS: CharacterPreset[] = [
  {
    id: 'rick-egg-boy',
    name: 'Egg-Body Cartoon Boy',
    style: '3d-cartoon',
    bodyType: 'egg',
    description: "Classic Rick's Clips / Ifology style: spherical head, egg torso, thin stick limbs, disc eyes.",
    defaultOutfit: 'hoodie',
    defaultHeadwear: 'hair_round',
    defaultProp: 'phone',
    defaultEmotion: 'neutral',
    previewColor: '#f43f5e',
  },
  {
    id: 'rick-clerk',
    name: 'Convenience Store Clerk',
    style: '3d-cartoon',
    bodyType: 'egg',
    description: "Egg torso with store apron, sleepy expressive eyes, holds lottery ticket or coffee cup.",
    defaultOutfit: 'clerk',
    defaultHeadwear: 'cap',
    defaultProp: 'lottery_ticket',
    defaultEmotion: 'smug',
    previewColor: '#0ea5e9',
  },
  {
    id: 'rick-doctor',
    name: 'Clinic Doctor',
    style: '3d-cartoon',
    bodyType: 'egg',
    description: "White lab coat, stethoscope, large curious eyes, clinical gestures.",
    defaultOutfit: 'doctor',
    defaultHeadwear: 'glasses',
    defaultProp: 'book',
    defaultEmotion: 'thinking',
    previewColor: '#10b981',
  },
  {
    id: 'zagd-demonstrator',
    name: 'Zack D Medical Demonstrator',
    style: '3d-informational',
    bodyType: 'humanoid',
    description: "Smooth anatomical mannequin standing on infinite navy grid with floating callout arrows.",
    defaultOutfit: 'casual',
    defaultHeadwear: 'none',
    defaultProp: 'none',
    defaultEmotion: 'neutral',
    previewColor: '#38bdf8',
  },
  {
    id: 'chibi-pastel',
    name: 'Chibi Pastel Explorer',
    style: 'flat-vector',
    bodyType: 'chibi',
    description: "Big expressive head, compact pastel hoodie, round mitten hands, bouncy spring animation.",
    defaultOutfit: 'hoodie',
    defaultHeadwear: 'hair_round',
    defaultProp: 'coffee_mug',
    defaultEmotion: 'happy',
    previewColor: '#a855f7',
  },
  {
    id: 'retro-pixel-hero',
    name: 'Retro 8-Bit Pixel Knight',
    style: 'pixel-art',
    bodyType: 'pixel',
    description: "16x16 pixel sprite with CRT scanlines, sword, armor, retro stepped keyframes.",
    defaultOutfit: 'armor',
    defaultHeadwear: 'soldier_helmet',
    defaultProp: 'sword',
    defaultEmotion: 'neutral',
    previewColor: '#f59e0b',
  },
  {
    id: 'stickman-runner',
    name: 'Silhouette Stickman',
    style: 'stickman',
    bodyType: 'stick',
    description: "Solid black jointed silhouette with exaggerated rotational joints and fluid running motion.",
    defaultOutfit: 'casual',
    defaultHeadwear: 'none',
    defaultProp: 'none',
    defaultEmotion: 'neutral',
    previewColor: '#71717a',
  },
];

export const CHARACTER_OUTFITS = [
  { id: 'casual', label: 'Casual Shirt' },
  { id: 'hoodie', label: 'Cozy Hoodie' },
  { id: 'suit', label: 'Business Suit' },
  { id: 'clerk', label: 'Store Uniform' },
  { id: 'doctor', label: 'Doctor Lab Coat' },
  { id: 'king', label: 'Royal Robe' },
  { id: 'armor', label: 'Knight Armor' },
  { id: 'chef', label: 'Chef Uniform' },
  { id: 'wizard', label: 'Wizard Robe' },
  { id: 'athlete', label: 'Tracksuit' },
];

export const CHARACTER_HEADWEAR = [
  { id: 'none', label: 'None' },
  { id: 'hair_round', label: 'Round Hair' },
  { id: 'hair_slick', label: 'Slick Hair' },
  { id: 'cap', label: 'Baseball Cap' },
  { id: 'bucket_hat', label: 'Bucket Hat' },
  { id: 'crown', label: 'Gold Crown' },
  { id: 'glasses', label: 'Eyeglasses' },
  { id: 'wizard_hat', label: 'Pointy Wizard Hat' },
  { id: 'chef_hat', label: 'Chef Toque' },
  { id: 'afro', label: 'Afro Hair' },
];

export const CHARACTER_PROPS = [
  { id: 'none', label: 'None' },
  { id: 'phone', label: 'Smartphone' },
  { id: 'coffee_mug', label: 'Coffee Mug' },
  { id: 'lottery_ticket', label: 'Lottery Ticket' },
  { id: 'briefcase', label: 'Briefcase' },
  { id: 'book', label: 'Hardcover Book' },
  { id: 'sword', label: 'Sword' },
  { id: 'torch', label: 'Torch' },
];

export const CHARACTER_EMOTIONS = [
  { id: 'neutral', label: 'Neutral' },
  { id: 'happy', label: 'Happy (curved eyes)' },
  { id: 'surprised', label: 'Surprised (wide eyes)' },
  { id: 'angry', label: 'Angry (angled brows)' },
  { id: 'thinking', label: 'Thinking (raised brow)' },
  { id: 'smug', label: 'Smug (asymmetric)' },
  { id: 'sad', label: 'Sad' },
];

export const CHARACTER_ACTIONS = [
  { id: 'idle', label: 'Breathing Idle' },
  { id: 'talk', label: 'Talking / Explaining' },
  { id: 'walk', label: 'Walking Forward' },
  { id: 'point', label: 'Pointing at Object' },
  { id: 'hold_prop', label: 'Holding Prop' },
  { id: 'wave', label: 'Waving Hand' },
  { id: 'jump', label: 'Jumping in Surprise' },
  { id: 'react', label: 'Shocked Reaction' },
  { id: 'celebrate', label: 'Celebrating Win' },
];
