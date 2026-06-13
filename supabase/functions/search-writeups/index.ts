// Edge Function: search-writeups
// Usa Claude con web_search para encontrar write-ups públicos de referencia.
import Anthropic from 'npm:@anthropic-ai/sdk@0.27.0';
import { corsHeaders, jsonResponse, parseJsonFromText } from '../_shared/cors.ts';

const MODEL = 'claude-sonnet-4-6';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { machineName, platform, categories } = await req.json();
    if (!machineName) return jsonResponse({ error: 'machineName requerido' }, 400);

    const client = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY')! });

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1500,
      tools: [
        {
          type: 'web_search_20250305',
          name: 'web_search',
        } as any,
      ],
      messages: [
        {
          role: 'user',
          content: `Busca write-ups públicos de la máquina "${machineName}" de ${String(
            platform
          ).toUpperCase()}.
Categorías: ${(categories ?? []).join(', ') || 'N/A'}.
Devuelve una lista de 3-5 write-ups relevantes con título, URL y resumen breve.
Responde SOLO con JSON: { "references": [{ "title": "", "url": "", "description": "" }] }`,
        },
      ],
    });

    // Concatenar todos los bloques de texto de la respuesta.
    const text = response.content
      .filter((c) => c.type === 'text')
      // @ts-ignore
      .map((c) => c.text)
      .join('\n');

    let references: unknown[] = [];
    try {
      references = parseJsonFromText(text).references ?? [];
    } catch {
      references = [];
    }

    return jsonResponse({ references });
  } catch (err) {
    console.error('search-writeups error:', err);
    return jsonResponse({ error: String(err) }, 500);
  }
});
