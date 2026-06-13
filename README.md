# PWNotes

**Bitácora inteligente de estudio colaborativo para ciberseguridad.**

PWNotes ayuda a estudiantes de ciberseguridad a registrar las máquinas que hacen
(HTB, THM, VulnHub), documentar sus write-ups, repasar conceptos con flashcards
de repetición espaciada (SM-2), estudiar en equipo y recibir recomendaciones de
máquinas generadas por IA según su nivel real.

## Stack

- **Frontend:** React 18 + Vite + TypeScript
- **Estilos:** Tailwind CSS + shadcn/ui (dark mode)
- **Backend:** Supabase (PostgreSQL, Auth, Storage, Realtime)
- **IA:** Claude (`claude-sonnet-4-6`) vía Supabase Edge Functions
- **Estado:** TanStack Query + Zustand
- **Router:** React Router v6
- **Gráficas:** Recharts

## Estructura

```
src/
  components/   ui, layout, auth, dashboard, machines, writeups, flashcards, team, shared
  hooks/        useAuth, useProfile, useMachines, useWriteups, useFlashcards, useTeam, ...
  lib/          supabase, types, constants, sm2, utils, database.types
  pages/        Landing, auth, Dashboard, machines, writeups, flashcards, team, profile
  store/        appStore (Zustand)
supabase/
  migrations/   001 schema · 002 RLS · 003 funciones/triggers/storage
  functions/    ai-recommendations · generate-flashcards · process-pdf · search-writeups
```

## Puesta en marcha (local)

1. **Instala dependencias**

   ```bash
   npm install
   ```

2. **Configura variables de entorno** — copia `.env.example` a `.env`:

   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```

3. **Aplica las migraciones** en tu proyecto Supabase (SQL Editor o CLI), en orden:
   `001_initial_schema.sql`, `002_rls_policies.sql`, `003_functions_triggers.sql`.
   Las migraciones crean también los buckets de Storage (`documents`, `avatars`).

4. **(Opcional) Regenera los tipos** tras cambios de schema:

   ```bash
   supabase gen types typescript --project-id TU_PROJECT_ID > src/lib/database.types.ts
   ```

5. **Arranca el dev server**

   ```bash
   npm run dev
   ```

## Edge Functions

Las llamadas a Claude se hacen **siempre** desde Edge Functions, nunca desde el
cliente. Configura el secreto en Supabase → Edge Functions → Secrets:

```
ANTHROPIC_API_KEY=sk-ant-...
```

Despliega las funciones:

```bash
supabase functions deploy ai-recommendations
supabase functions deploy generate-flashcards
supabase functions deploy process-pdf
supabase functions deploy search-writeups
```

| Función | Qué hace |
|---|---|
| `ai-recommendations` | Recomienda 3 máquinas según historial y niveles |
| `generate-flashcards` | Crea un deck de flashcards desde un write-up |
| `process-pdf` | Lee un PDF y genera flashcards (preview antes de guardar) |
| `search-writeups` | Busca write-ups públicos de referencia (web search) |

## Despliegue en Lovable

El proyecto es una SPA pura (sin Next.js ni SSR), 100% compatible con Lovable.
Conecta el repositorio, configura la integración de Supabase (URL + anon key) en
Settings, y listo.

## Scripts

- `npm run dev` — servidor de desarrollo
- `npm run build` — build de producción (typecheck + vite build)
- `npm run preview` — previsualiza el build
