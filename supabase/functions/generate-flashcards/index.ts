// Edge Function: generate-flashcards
// Genera flashcards a partir de un write-up usando Claude y crea el deck.
import Anthropic from 'npm:@anthropic-ai/sdk@0.27.0';
import { createClient } from 'npm:@supabase/supabase-js@2.43.0';
import { corsHeaders, jsonResponse, parseJsonFromText } from '../_shared/cors.ts';

const MODEL = 'claude-sonnet-4-6';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { writeupId, deckName } = await req.json();
    if (!writeupId) return jsonResponse({ error: 'writeupId requerido' }, 400);

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );
    const client = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY')! });

    const { data: writeup, error: wErr } = await supabaseAdmin
      .from('writeups')
      .select('id, user_id, title, content')
      .eq('id', writeupId)
      .single();
    if (wErr || !writeup) return jsonResponse({ error: 'Write-up no encontrado' }, 404);

    const prompt = `
Eres un experto en ciberseguridad. Analiza este write-up de una máquina de Hack The Box / TryHackMe y genera flashcards de estudio para los conceptos clave.

WRITE-UP:
${writeup.content || '(sin contenido)'}

INSTRUCCIONES:
- Genera entre 8 y 15 flashcards.
- Cada flashcard debe cubrir UN concepto específico (comando, vulnerabilidad, técnica, herramienta).
- El "front" es la pregunta o término; el "back" es la respuesta o explicación clara y concisa.
- Si es un comando, incluye el ejemplo exacto en example_code.
- Responde ÚNICAMENTE con JSON válido:

{
  "flashcards": [
    {
      "front": "¿Para qué sirve el comando enum4linux?",
      "back": "Herramienta para enumerar información de sistemas Windows y Samba.",
      "tags": ["enumeration", "smb"],
      "example_code": "enum4linux -a 10.10.10.1"
    }
  ]
}`;

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 2500,
      messages: [{ role: 'user', content: prompt }],
    });

    const textContent = response.content.find((c) => c.type === 'text');
    // @ts-ignore
    const parsed = parseJsonFromText(textContent?.text ?? '{}');
    const flashcards = parsed.flashcards ?? [];

    if (flashcards.length === 0) {
      return jsonResponse({ error: 'No se generaron flashcards', count: 0 }, 200);
    }

    // Crear deck.
    const { data: deck, error: deckErr } = await supabaseAdmin
      .from('flashcard_decks')
      .insert({
        user_id: writeup.user_id,
        name: deckName || `Flashcards: ${writeup.title}`,
        description: 'Generado automáticamente desde un write-up.',
        source: 'writeup',
        source_writeup_id: writeup.id,
      })
      .select()
      .single();
    if (deckErr || !deck) throw deckErr;

    // Insertar flashcards.
    await supabaseAdmin.from('flashcards').insert(
      flashcards.map((f: any) => ({
        deck_id: deck.id,
        front: f.front,
        back: f.back,
        tags: f.tags ?? [],
        example_code: f.example_code ?? null,
        hint: f.hint ?? null,
      }))
    );

    // Registrar conteo en el write-up.
    await supabaseAdmin
      .from('writeups')
      .update({ ai_generated_flashcards_count: flashcards.length })
      .eq('id', writeup.id);

    return jsonResponse({ deckId: deck.id, count: flashcards.length, flashcards });
  } catch (err) {
    console.error('generate-flashcards error:', err);
    return jsonResponse({ error: String(err) }, 500);
  }
});
