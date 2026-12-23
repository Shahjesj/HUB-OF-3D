/**
 * Motion Man Quality Engine
 * Controls iteration depth, verification passes, and token budgeting per build.
 * Inspired by Creatorize's Low → Ultra quality ladder.
 */

export type QualityLevel = 'low' | 'standard' | 'verified' | 'ultra';

export interface QualityProfile {
  level: QualityLevel;
  label: string;
  description: string;
  icon: string;
  directorPassEnabled: boolean;
  verificationPasses: number;
  refinementRounds: number;
  tokenEstimate: string;
  timeEstimate: string;
  color: string;
  badgeColor: string;
}

export const QUALITY_PROFILES: Record<QualityLevel, QualityProfile> = {
  low: {
    level: 'low',
    label: 'Low',
    description: 'Fast builds, great for drafts & rapid iteration',
    icon: '⚡',
    directorPassEnabled: false,
    verificationPasses: 0,
    refinementRounds: 0,
    tokenEstimate: '1–3M',
    timeEstimate: '1–3 min',
    color: '#22d3ee',
    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
  },
  standard: {
    level: 'standard',
    label: 'Standard',
    description: 'Balanced quality and speed — great for most content',
    icon: '⚖️',
    directorPassEnabled: true,
    verificationPasses: 0,
    refinementRounds: 1,
    tokenEstimate: '3–6M',
    timeEstimate: '3–8 min',
    color: '#a3e635',
    badgeColor: 'bg-lime-500/20 text-lime-300 border-lime-500/40',
  },
  verified: {
    level: 'verified',
    label: 'Verified',
    description: 'AI checks and auto-fixes its own output for polished results',
    icon: '✅',
    directorPassEnabled: true,
    verificationPasses: 1,
    refinementRounds: 2,
    tokenEstimate: '6–12M',
    timeEstimate: '8–20 min',
    color: '#fb923c',
    badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  },
  ultra: {
    level: 'ultra',
    label: 'Ultra',
    description: 'Maximum quality — deep multi-pass iteration, production ready',
    icon: '🔥',
    directorPassEnabled: true,
    verificationPasses: 2,
    refinementRounds: 3,
    tokenEstimate: '10–25M',
    timeEstimate: '20–60 min',
    color: '#f472b6',
    badgeColor: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
  },
};

export function getQualityProfile(level: QualityLevel): QualityProfile {
  return QUALITY_PROFILES[level] ?? QUALITY_PROFILES.standard;
}

export function getDefaultQuality(): QualityLevel {
  return 'standard';
}

export function shouldRunDirectorPass(level: QualityLevel): boolean {
  return QUALITY_PROFILES[level].directorPassEnabled;
}

export function getVerificationPasses(level: QualityLevel): number {
  return QUALITY_PROFILES[level].verificationPasses;
}

export function getRefinementRounds(level: QualityLevel): number {
  return QUALITY_PROFILES[level].refinementRounds;
}
