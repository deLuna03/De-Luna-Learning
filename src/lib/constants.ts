import type {
  Difficulty,
  Platform,
  MachineStatus,
  OS,
  DifficultyFelt,
} from './types';

export const DIFFICULTIES: { value: Difficulty; label: string; numeric: number; color: string }[] = [
  { value: 'very_easy', label: 'Very Easy', numeric: 1, color: '#10B981' },
  { value: 'easy', label: 'Easy', numeric: 2, color: '#06B6D4' },
  { value: 'medium', label: 'Medium', numeric: 3, color: '#F59E0B' },
  { value: 'hard', label: 'Hard', numeric: 4, color: '#EF4444' },
  { value: 'insane', label: 'Insane', numeric: 5, color: '#EC4899' },
];

export const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  very_easy: '#10B981',
  easy: '#06B6D4',
  medium: '#F59E0B',
  hard: '#EF4444',
  insane: '#EC4899',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  very_easy: 'Very Easy',
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  insane: 'Insane',
};

export const PLATFORMS: { value: Platform; label: string; color: string }[] = [
  { value: 'htb', label: 'Hack The Box', color: '#9FEF00' },
  { value: 'thm', label: 'TryHackMe', color: '#FF0000' },
  { value: 'vulnhub', label: 'VulnHub', color: '#F59E0B' },
  { value: 'other', label: 'Other', color: '#94A3B8' },
];

export const PLATFORM_LABELS: Record<Platform, string> = {
  htb: 'HTB',
  thm: 'THM',
  vulnhub: 'VulnHub',
  other: 'Other',
};

export const PLATFORM_COLORS: Record<Platform, string> = {
  htb: '#9FEF00',
  thm: '#FF0000',
  vulnhub: '#F59E0B',
  other: '#94A3B8',
};

export const STATUS_LABELS: Record<MachineStatus, string> = {
  in_progress: 'En Progreso',
  completed: 'Completada',
  pending: 'Pendiente',
  abandoned: 'Abandonada',
};

export const STATUS_COLORS: Record<MachineStatus, string> = {
  in_progress: '#F59E0B',
  completed: '#10B981',
  pending: '#94A3B8',
  abandoned: '#64748B',
};

export const OS_LABELS: Record<OS, string> = {
  linux: 'Linux',
  windows: 'Windows',
  other: 'Otro',
  unknown: 'Desconocido',
};

export const DIFFICULTY_FELT_LABELS: Record<DifficultyFelt, string> = {
  too_easy: 'Muy fácil',
  right: 'Justo',
  challenging: 'Retadora',
  too_hard: 'Muy difícil',
};

export const CATEGORY_SLUGS = [
  'web',
  'active-directory',
  'network',
  'crypto',
  'forensics',
  'pwn',
  'misc',
] as const;

// Puntos base por dificultad (para subir niveles).
export const DIFFICULTY_BASE_POINTS: Record<number, number> = {
  1: 5,
  2: 10,
  3: 20,
  4: 35,
  5: 50,
};

export const DIFFICULTY_FELT_MULTIPLIER: Record<DifficultyFelt, number> = {
  too_easy: 0.5,
  right: 1.0,
  challenging: 1.2,
  too_hard: 0.8,
};

export const APP_NAME = 'PWNotes';
export const APP_TAGLINE = 'Tu bitácora inteligente de ciberseguridad';
