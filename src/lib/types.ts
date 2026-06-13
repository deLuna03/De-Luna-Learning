import type { Database } from './database.types';

// Atajos a las filas de la base de datos.
type Tables = Database['public']['Tables'];

export type Profile = Tables['profiles']['Row'];
export type SkillCategory = Tables['skill_categories']['Row'];
export type UserSkillLevel = Tables['user_skill_levels']['Row'];
export type Team = Tables['teams']['Row'];
export type TeamMember = Tables['team_members']['Row'];
export type TeamInvitation = Tables['team_invitations']['Row'];
export type Machine = Tables['machines']['Row'];
export type MachineSession = Tables['machine_sessions']['Row'];
export type Writeup = Tables['writeups']['Row'];
export type FlashcardDeck = Tables['flashcard_decks']['Row'];
export type Flashcard = Tables['flashcards']['Row'];
export type FlashcardProgress = Tables['flashcard_progress']['Row'];
export type Document = Tables['documents']['Row'];
export type Notification = Tables['notifications']['Row'];
export type MachineRecommendation = Tables['machine_recommendations']['Row'];
export type StudySession = Tables['study_sessions']['Row'];

// Enums de dominio.
export type Difficulty = 'very_easy' | 'easy' | 'medium' | 'hard' | 'insane';
export type Platform = 'htb' | 'thm' | 'vulnhub' | 'other';
export type MachineStatus = 'in_progress' | 'completed' | 'abandoned' | 'pending';
export type OS = 'linux' | 'windows' | 'other' | 'unknown';
export type DifficultyFelt = 'too_easy' | 'right' | 'challenging' | 'too_hard';
export type StudyQuality = 'hard' | 'good' | 'easy';

// Tipos compuestos / con joins.
export type UserSkillLevelWithCategory = UserSkillLevel & {
  skill_categories: Pick<SkillCategory, 'name' | 'slug' | 'color' | 'icon'> | null;
};

export type TeamMemberWithProfile = TeamMember & {
  profiles: Profile | null;
};

export type TeamInvitationWithRelations = TeamInvitation & {
  teams: Pick<Team, 'id' | 'name'> | null;
  inviter: Pick<Profile, 'id' | 'username' | 'display_name' | 'avatar_url'> | null;
};

// Referencias de write-ups producidas por la IA.
export interface ReferenceWriteup {
  title: string;
  url: string;
  description: string;
}

// Flashcard generada por IA (antes de persistir).
export interface GeneratedFlashcard {
  front: string;
  back: string;
  tags?: string[];
  example_code?: string;
  hint?: string;
}

// Recomendación de máquina devuelta por la Edge Function.
export interface AIRecommendation {
  machine_name: string;
  platform: Platform;
  difficulty: Difficulty;
  categories: string[];
  reason: string;
  external_url: string | null;
}
