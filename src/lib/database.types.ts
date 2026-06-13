// Tipos de la base de datos en formato compatible con
// `supabase gen types typescript`. En Lovable, regenera este archivo
// con: supabase gen types typescript --project-id <ID> > src/lib/database.types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string;
          avatar_url: string | null;
          bio: string | null;
          overall_level: 'beginner' | 'intermediate' | 'advanced';
          total_machines_pwned: number;
          total_flashcards_reviewed: number;
          study_streak_days: number;
          last_active_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name: string;
          avatar_url?: string | null;
          bio?: string | null;
          overall_level?: 'beginner' | 'intermediate' | 'advanced';
          total_machines_pwned?: number;
          total_flashcards_reviewed?: number;
          study_streak_days?: number;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      skill_categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          icon: string | null;
          color: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          icon?: string | null;
          color?: string | null;
        };
        Update: Partial<Database['public']['Tables']['skill_categories']['Insert']>;
        Relationships: [];
      };
      user_skill_levels: {
        Row: {
          id: string;
          user_id: string;
          category_id: string;
          level_score: number;
          machines_completed: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          category_id: string;
          level_score?: number;
          machines_completed?: number;
        };
        Update: Partial<Database['public']['Tables']['user_skill_levels']['Insert']>;
        Relationships: [];
      };
      teams: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          owner_id: string;
          invite_code: string;
          max_members: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          owner_id: string;
          invite_code?: string;
          max_members?: number;
        };
        Update: Partial<Database['public']['Tables']['teams']['Insert']>;
        Relationships: [];
      };
      team_members: {
        Row: {
          id: string;
          team_id: string;
          user_id: string;
          role: 'owner' | 'member';
          joined_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          user_id: string;
          role?: 'owner' | 'member';
        };
        Update: Partial<Database['public']['Tables']['team_members']['Insert']>;
        Relationships: [];
      };
      team_invitations: {
        Row: {
          id: string;
          team_id: string;
          inviter_id: string;
          invitee_id: string;
          status: 'pending' | 'accepted' | 'rejected' | 'expired';
          message: string | null;
          created_at: string;
          updated_at: string;
          expires_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          inviter_id: string;
          invitee_id: string;
          status?: 'pending' | 'accepted' | 'rejected' | 'expired';
          message?: string | null;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['team_invitations']['Insert']>;
        Relationships: [];
      };
      machines: {
        Row: {
          id: string;
          platform: 'htb' | 'thm' | 'vulnhub' | 'other';
          platform_machine_id: string | null;
          name: string;
          slug: string;
          difficulty: 'very_easy' | 'easy' | 'medium' | 'hard' | 'insane';
          difficulty_numeric: number | null;
          os: 'linux' | 'windows' | 'other' | 'unknown';
          categories: string[];
          description: string | null;
          is_retired: boolean;
          is_active: boolean;
          external_url: string | null;
          image_url: string | null;
          points: number | null;
          fetched_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          platform: 'htb' | 'thm' | 'vulnhub' | 'other';
          platform_machine_id?: string | null;
          name: string;
          slug: string;
          difficulty: 'very_easy' | 'easy' | 'medium' | 'hard' | 'insane';
          os?: 'linux' | 'windows' | 'other' | 'unknown';
          categories?: string[];
          description?: string | null;
          external_url?: string | null;
        };
        Update: Partial<Database['public']['Tables']['machines']['Insert']>;
        Relationships: [];
      };
      machine_sessions: {
        Row: {
          id: string;
          machine_id: string | null;
          user_id: string;
          team_id: string | null;
          machine_name: string;
          machine_platform: string;
          machine_difficulty: string;
          status: 'in_progress' | 'completed' | 'abandoned' | 'pending';
          mode: 'solo' | 'team';
          categories_used: string[];
          time_spent_minutes: number;
          difficulty_felt: 'too_easy' | 'right' | 'challenging' | 'too_hard' | null;
          notes: string | null;
          started_at: string;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          machine_id?: string | null;
          user_id: string;
          team_id?: string | null;
          machine_name: string;
          machine_platform: string;
          machine_difficulty: string;
          status?: 'in_progress' | 'completed' | 'abandoned' | 'pending';
          mode?: 'solo' | 'team';
          categories_used?: string[];
          time_spent_minutes?: number;
          difficulty_felt?: 'too_easy' | 'right' | 'challenging' | 'too_hard' | null;
          notes?: string | null;
          completed_at?: string | null;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['machine_sessions']['Insert']>;
        Relationships: [];
      };
      writeups: {
        Row: {
          id: string;
          session_id: string;
          user_id: string;
          title: string;
          content: string;
          is_public: boolean;
          tags: string[];
          commands_used: string[];
          tools_used: string[];
          concepts_learned: string[];
          ai_summary: string | null;
          reference_writeups: Json;
          ai_generated_flashcards_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          user_id: string;
          title: string;
          content?: string;
          is_public?: boolean;
          tags?: string[];
          commands_used?: string[];
          tools_used?: string[];
          concepts_learned?: string[];
          ai_summary?: string | null;
          reference_writeups?: Json;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['writeups']['Insert']>;
        Relationships: [];
      };
      flashcard_decks: {
        Row: {
          id: string;
          user_id: string;
          team_id: string | null;
          name: string;
          description: string | null;
          category_slug: string | null;
          source: 'manual' | 'ai_generated' | 'pdf_import' | 'writeup';
          source_writeup_id: string | null;
          source_document_id: string | null;
          is_shared_with_team: boolean;
          card_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          team_id?: string | null;
          name: string;
          description?: string | null;
          category_slug?: string | null;
          source?: 'manual' | 'ai_generated' | 'pdf_import' | 'writeup';
          source_writeup_id?: string | null;
          source_document_id?: string | null;
          is_shared_with_team?: boolean;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['flashcard_decks']['Insert']>;
        Relationships: [];
      };
      flashcards: {
        Row: {
          id: string;
          deck_id: string;
          front: string;
          back: string;
          tags: string[];
          example_code: string | null;
          hint: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          deck_id: string;
          front: string;
          back: string;
          tags?: string[];
          example_code?: string | null;
          hint?: string | null;
        };
        Update: Partial<Database['public']['Tables']['flashcards']['Insert']>;
        Relationships: [];
      };
      flashcard_progress: {
        Row: {
          id: string;
          user_id: string;
          flashcard_id: string;
          ease_factor: number;
          interval_days: number;
          repetitions: number;
          next_review_at: string;
          last_reviewed_at: string | null;
          last_quality: number | null;
          total_reviews: number;
          correct_reviews: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          flashcard_id: string;
          ease_factor?: number;
          interval_days?: number;
          repetitions?: number;
          next_review_at?: string;
          last_reviewed_at?: string | null;
          last_quality?: number | null;
          total_reviews?: number;
          correct_reviews?: number;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['flashcard_progress']['Insert']>;
        Relationships: [];
      };
      documents: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          file_path: string;
          file_size_bytes: number | null;
          mime_type: string;
          status: 'uploading' | 'processing' | 'ready' | 'error';
          extracted_text: string | null;
          page_count: number | null;
          ai_processed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          file_path: string;
          file_size_bytes?: number | null;
          mime_type?: string;
          status?: 'uploading' | 'processing' | 'ready' | 'error';
        };
        Update: Partial<Database['public']['Tables']['documents']['Insert']>;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          message: string;
          data: Json;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          message: string;
          data?: Json;
          is_read?: boolean;
        };
        Update: Partial<Database['public']['Tables']['notifications']['Insert']>;
        Relationships: [];
      };
      machine_recommendations: {
        Row: {
          id: string;
          user_id: string;
          machine_id: string | null;
          machine_name: string;
          machine_platform: string;
          machine_difficulty: string;
          machine_categories: string[];
          recommendation_reason: string;
          score: number;
          external_url: string | null;
          generated_at: string;
          expires_at: string;
          was_shown: boolean;
          was_acted_on: boolean;
        };
        Insert: {
          id?: string;
          user_id: string;
          machine_id?: string | null;
          machine_name: string;
          machine_platform: string;
          machine_difficulty: string;
          machine_categories?: string[];
          recommendation_reason: string;
          score?: number;
          external_url?: string | null;
        };
        Update: Partial<Database['public']['Tables']['machine_recommendations']['Insert']>;
        Relationships: [];
      };
      study_sessions: {
        Row: {
          id: string;
          user_id: string;
          deck_id: string | null;
          session_type: 'flashcard' | 'quiz';
          cards_reviewed: number;
          cards_correct: number;
          duration_minutes: number;
          started_at: string;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          deck_id?: string | null;
          session_type: 'flashcard' | 'quiz';
          cards_reviewed?: number;
          cards_correct?: number;
          duration_minutes?: number;
          completed_at?: string | null;
        };
        Update: Partial<Database['public']['Tables']['study_sessions']['Insert']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      increment_skill_level: {
        Args: { p_user_id: string; p_category_id: string; p_points: number };
        Returns: undefined;
      };
      increment_machines_pwned: {
        Args: { p_user_id: string };
        Returns: undefined;
      };
      is_team_member: {
        Args: { p_team_id: string; p_user_id: string };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
