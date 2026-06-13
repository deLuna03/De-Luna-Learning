// Edge Function: ai-recommendations
// Genera recomendaciones de máquinas con Claude según el historial del usuario.
import Anthropic from 'npm:@anthropic-ai/sdk@0.27.0';
import { createClient } from 'npm:@supabase/supabase-js@2.43.0';
import { corsHeaders, jsonResponse, parseJsonFromText } from '../_shared/cors.ts';

const MODEL = 'claude-sonnet-4-6';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { userId } = await req.json();
    if (!userId) return jsonResponse({ error: 'userId requerido' }, 400);

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );
    const client = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY')! });

    // 1. Historial.
    const { data: sessions } = await supabaseAdmin
      .from('machine_sessions')
      .select('machine_name, machine_platform, machine_difficulty, difficulty_felt, categories_used, status')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .order('completed_at', { ascending: false })
      .limit(10);

    const { data: skillLevels } = await supabaseAdmin
      .from('user_skill_levels')
      .select('level_score, machines_completed, skill_categories(name, slug)')
      .eq('user_id', userId);

    const completedCount = sessions?.length ?? 0;

    // 2. Prompt.
    const prompt = `
Eres un asistente de ciberseguridad que recomienda máquinas de práctica (Hack The Box, TryHackMe) basándote en el historial del estudiante.

HISTORIAL DE MÁQUINAS COMPLETADAS (${completedCount}):
${JSON.stringify(sessions ?? [], null, 2)}

NIVELES POR CATEGORÍA (0-100):
${JSON.stringify(skillLevels ?? [], null, 2)}

REGLAS:
- Si el estudiante tiene menos de 3 máquinas completadas, recomienda SOLO Very Easy y Easy.
- Si tiene 4-10, mezcla Easy y Medium.
- Considera las categorías con menor level_score para reforzarlas.
- Si muchas máquinas fueron calificadas como "too_easy", sube la dificultad.
- Si muchas fueron "too_hard", baja la dificultad.

Responde ÚNICAMENTE con JSON válido (sin markdown, sin texto extra):
{
  "recommendations": [
    {
      "machine_name": "Nombre de la máquina",
      "platform": "htb" | "thm" | "other",
      "difficulty": "very_easy" | "easy" | "medium" | "hard",
      "categories": ["web", "network"],
      "reason": "Explicación en español de por qué se recomienda esta máquina",
      "external_url": "URL de la máquina si la conoces, o null"
    }
  ]
}`;

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    });

    const textContent = response.content.find((c) => c.type === 'text');
    // @ts-ignore - text está presente en bloques de tipo text
    const parsed = parseJsonFromText(textContent?.text ?? '{}');
    const recommendations = parsed.recommendations ?? [];

    // 3. Limpiar expiradas y guardar.
    await supabaseAdmin
      .from('machine_recommendations')
      .delete()
      .eq('user_id', userId);

    if (recommendations.length > 0) {
      await supabaseAdmin.from('machine_recommendations').insert(
        recommendations.map((r: any) => ({
          user_id: userId,
          machine_name: r.machine_name,
          machine_platform: r.platform,
          machine_difficulty: r.difficulty,
          machine_categories: r.categories ?? [],
          recommendation_reason: r.reason,
          external_url: r.external_url ?? null,
        }))
      );
    }

    return jsonResponse({ recommendations });
  } catch (err) {
    console.error('ai-recommendations error:', err);
    return jsonResponse({ error: String(err) }, 500);
  }
});
