import { BrowserRouter, Routes, Route } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/hooks/useAuth';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AppShell } from '@/components/layout/AppShell';

import { Landing } from '@/pages/Landing';
import { Login } from '@/pages/auth/Login';
import { Register } from '@/pages/auth/Register';
import { Dashboard } from '@/pages/Dashboard';
import { MachinesPage } from '@/pages/machines/MachinesPage';
import { MachineDetailPage } from '@/pages/machines/MachineDetailPage';
import { WriteupsPage } from '@/pages/writeups/WriteupsPage';
import { WriteupDetailPage } from '@/pages/writeups/WriteupDetailPage';
import { WriteupEditPage } from '@/pages/writeups/WriteupEditPage';
import { FlashcardsPage } from '@/pages/flashcards/FlashcardsPage';
import { DeckDetailPage } from '@/pages/flashcards/DeckDetailPage';
import { StudyPage } from '@/pages/flashcards/StudyPage';
import { TeamPage } from '@/pages/team/TeamPage';
import { ProfilePage } from '@/pages/profile/ProfilePage';
import { NotFound } from '@/pages/NotFound';

/** Envuelve una página protegida dentro del AppShell. */
function Shell({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/dashboard" element={<Shell><Dashboard /></Shell>} />
          <Route path="/machines" element={<Shell><MachinesPage /></Shell>} />
          <Route path="/machines/:sessionId" element={<Shell><MachineDetailPage /></Shell>} />
          <Route path="/writeups" element={<Shell><WriteupsPage /></Shell>} />
          <Route path="/writeups/:writeupId" element={<Shell><WriteupDetailPage /></Shell>} />
          <Route path="/writeups/:writeupId/edit" element={<Shell><WriteupEditPage /></Shell>} />
          <Route path="/flashcards" element={<Shell><FlashcardsPage /></Shell>} />
          <Route path="/flashcards/:deckId" element={<Shell><DeckDetailPage /></Shell>} />
          <Route path="/flashcards/:deckId/study" element={<Shell><StudyPage /></Shell>} />
          <Route path="/team" element={<Shell><TeamPage /></Shell>} />
          <Route path="/profile" element={<Shell><ProfilePage /></Shell>} />
          <Route path="/profile/:username" element={<Shell><ProfilePage /></Shell>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
