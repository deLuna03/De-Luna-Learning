-- =============================================
-- PWNotes — Migration 001: Schema Principal
-- =============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- TABLA: profiles
-- =============================================
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  overall_level TEXT DEFAULT 'beginner' CHECK (overall_level IN ('beginner', 'intermediate', 'advanced')),
  total_machines_pwned INT DEFAULT 0,
  total_flashcards_reviewed INT DEFAULT 0,
  study_streak_days INT DEFAULT 0,
  last_active_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- TABLA: skill_categories
-- =============================================
CREATE TABLE skill_categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  color TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO skill_categories (name, slug, description, icon, color) VALUES
  ('Web Exploitation', 'web', 'SQL Injection, XSS, SSRF, LFI, RFI, IDOR, etc.', 'Globe', '#06B6D4'),
  ('Active Directory', 'active-directory', 'Kerberoasting, Pass-the-Hash, BloodHound, DCSync, etc.', 'Network', '#7C3AED'),
  ('Network', 'network', 'Sniffing, MITM, scanning, protocolos, pivoting.', 'Wifi', '#10B981'),
  ('Cryptography', 'crypto', 'Hashing, cifrado, JWT, PKI, ataques a cifrados.', 'Lock', '#F59E0B'),
  ('Forensics', 'forensics', 'Análisis de memoria, disk, logs, pcap, esteganografía.', 'Search', '#EF4444'),
  ('Binary Exploitation (Pwn)', 'pwn', 'Buffer overflow, ROP, heap exploitation, shellcode.', 'Cpu', '#EC4899'),
  ('Miscellaneous', 'misc', 'OSINT, social engineering, scripting, otros.', 'Layers', '#94A3B8');

-- =============================================
-- TABLA: user_skill_levels
-- =============================================
CREATE TABLE user_skill_levels (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  category_id UUID REFERENCES skill_categories(id) ON DELETE CASCADE NOT NULL,
  level_score INT DEFAULT 0 CHECK (level_score BETWEEN 0 AND 100),
  machines_completed INT DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, category_id)
);

-- =============================================
-- TABLA: teams
-- =============================================
CREATE TABLE teams (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  invite_code TEXT UNIQUE DEFAULT upper(substr(md5(random()::TEXT), 1, 8)),
  max_members INT DEFAULT 10,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- TABLA: team_members
-- =============================================
CREATE TABLE team_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  role TEXT DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(team_id, user_id)
);

-- =============================================
-- TABLA: team_invitations
-- =============================================
CREATE TABLE team_invitations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE NOT NULL,
  inviter_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  invitee_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'expired')),
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days'),
  UNIQUE(team_id, invitee_id, status)
);

-- =============================================
-- TABLA: machines
-- =============================================
CREATE TABLE machines (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  platform TEXT NOT NULL CHECK (platform IN ('htb', 'thm', 'vulnhub', 'other')),
  platform_machine_id TEXT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('very_easy', 'easy', 'medium', 'hard', 'insane')),
  difficulty_numeric INT CHECK (difficulty_numeric BETWEEN 1 AND 5),
  os TEXT DEFAULT 'linux' CHECK (os IN ('linux', 'windows', 'other', 'unknown')),
  categories TEXT[] DEFAULT '{}',
  description TEXT,
  is_retired BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  external_url TEXT,
  image_url TEXT,
  points INT,
  fetched_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(platform, slug)
);

CREATE OR REPLACE FUNCTION set_difficulty_numeric()
RETURNS TRIGGER AS $$
BEGIN
  NEW.difficulty_numeric = CASE NEW.difficulty
    WHEN 'very_easy' THEN 1
    WHEN 'easy' THEN 2
    WHEN 'medium' THEN 3
    WHEN 'hard' THEN 4
    WHEN 'insane' THEN 5
  END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER machines_difficulty_numeric
BEFORE INSERT OR UPDATE ON machines
FOR EACH ROW EXECUTE FUNCTION set_difficulty_numeric();

-- =============================================
-- TABLA: machine_sessions
-- =============================================
CREATE TABLE machine_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  machine_id UUID REFERENCES machines(id) ON DELETE SET NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  machine_name TEXT NOT NULL,
  machine_platform TEXT NOT NULL,
  machine_difficulty TEXT NOT NULL,
  status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned', 'pending')),
  mode TEXT DEFAULT 'solo' CHECK (mode IN ('solo', 'team')),
  categories_used TEXT[] DEFAULT '{}',
  time_spent_minutes INT DEFAULT 0,
  difficulty_felt TEXT CHECK (difficulty_felt IN ('too_easy', 'right', 'challenging', 'too_hard')),
  notes TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- TABLA: writeups
-- =============================================
CREATE TABLE writeups (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES machine_sessions(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  content TEXT DEFAULT '',
  is_public BOOLEAN DEFAULT FALSE,
  tags TEXT[] DEFAULT '{}',
  commands_used TEXT[] DEFAULT '{}',
  tools_used TEXT[] DEFAULT '{}',
  concepts_learned TEXT[] DEFAULT '{}',
  ai_summary TEXT,
  reference_writeups JSONB DEFAULT '[]',
  ai_generated_flashcards_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- TABLA: flashcard_decks
-- =============================================
CREATE TABLE flashcard_decks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  category_slug TEXT,
  source TEXT DEFAULT 'manual' CHECK (source IN ('manual', 'ai_generated', 'pdf_import', 'writeup')),
  source_writeup_id UUID REFERENCES writeups(id) ON DELETE SET NULL,
  source_document_id UUID,
  is_shared_with_team BOOLEAN DEFAULT FALSE,
  card_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- TABLA: flashcards
-- =============================================
CREATE TABLE flashcards (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  deck_id UUID REFERENCES flashcard_decks(id) ON DELETE CASCADE NOT NULL,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  example_code TEXT,
  hint TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION update_deck_card_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE flashcard_decks SET card_count = card_count + 1 WHERE id = NEW.deck_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE flashcard_decks SET card_count = card_count - 1 WHERE id = OLD.deck_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER flashcards_update_count
AFTER INSERT OR DELETE ON flashcards
FOR EACH ROW EXECUTE FUNCTION update_deck_card_count();

-- =============================================
-- TABLA: flashcard_progress (SM-2)
-- =============================================
CREATE TABLE flashcard_progress (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  flashcard_id UUID REFERENCES flashcards(id) ON DELETE CASCADE NOT NULL,
  ease_factor FLOAT DEFAULT 2.5,
  interval_days INT DEFAULT 1,
  repetitions INT DEFAULT 0,
  next_review_at TIMESTAMPTZ DEFAULT NOW(),
  last_reviewed_at TIMESTAMPTZ,
  last_quality INT,
  total_reviews INT DEFAULT 0,
  correct_reviews INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, flashcard_id)
);

-- =============================================
-- TABLA: documents
-- =============================================
CREATE TABLE documents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size_bytes BIGINT,
  mime_type TEXT DEFAULT 'application/pdf',
  status TEXT DEFAULT 'processing' CHECK (status IN ('uploading', 'processing', 'ready', 'error')),
  extracted_text TEXT,
  page_count INT,
  ai_processed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- TABLA: notifications
-- =============================================
CREATE TABLE notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN (
    'team_invitation',
    'invitation_accepted',
    'invitation_rejected',
    'machine_recommendation',
    'study_reminder',
    'achievement',
    'team_activity'
  )),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data JSONB DEFAULT '{}',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- TABLA: machine_recommendations
-- =============================================
CREATE TABLE machine_recommendations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  machine_id UUID REFERENCES machines(id) ON DELETE CASCADE,
  machine_name TEXT NOT NULL,
  machine_platform TEXT NOT NULL,
  machine_difficulty TEXT NOT NULL,
  machine_categories TEXT[] DEFAULT '{}',
  recommendation_reason TEXT NOT NULL,
  score FLOAT DEFAULT 0.5,
  external_url TEXT,
  generated_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '3 days'),
  was_shown BOOLEAN DEFAULT FALSE,
  was_acted_on BOOLEAN DEFAULT FALSE
);

-- =============================================
-- TABLA: study_sessions
-- =============================================
CREATE TABLE study_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  deck_id UUID REFERENCES flashcard_decks(id) ON DELETE CASCADE,
  session_type TEXT NOT NULL CHECK (session_type IN ('flashcard', 'quiz')),
  cards_reviewed INT DEFAULT 0,
  cards_correct INT DEFAULT 0,
  duration_minutes INT DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ÍNDICES
-- =============================================
CREATE INDEX idx_machine_sessions_user ON machine_sessions(user_id);
CREATE INDEX idx_machine_sessions_status ON machine_sessions(status);
CREATE INDEX idx_writeups_user ON writeups(user_id);
CREATE INDEX idx_writeups_session ON writeups(session_id);
CREATE INDEX idx_flashcards_deck ON flashcards(deck_id);
CREATE INDEX idx_flashcard_progress_user ON flashcard_progress(user_id);
CREATE INDEX idx_flashcard_progress_next_review ON flashcard_progress(next_review_at);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id) WHERE is_read = FALSE;
CREATE INDEX idx_recommendations_user ON machine_recommendations(user_id);
CREATE INDEX idx_recommendations_expires ON machine_recommendations(expires_at);
