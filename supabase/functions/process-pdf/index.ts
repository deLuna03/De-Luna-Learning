// Edge Function: process-pdf
// Descarga un PDF de Storage, lo envía a Claude y devuelve flashcards generadas.
// El frontend muestra un preview y luego persiste el deck.
import Anthropic from 'npm:@anthropic-ai/sdk@0.27.0';
import { createClient } from 'npm:@supabase/supabase-js@2.43.0';
import { corsHeaders, jsonResponse, parseJsonFromText } from '../_shared/cors.ts';

const MODEL = 'claude-sonnet-4-6';

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { documentId } = await req.json();
    if (!documentId) return jsonResponse({ error: 'documentId requerido' }, 400);

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );
    const client = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY')! });

    const { data: doc, error: docErr } = await supabaseAdmin
      .from('documents')
      .select('id, user_id, file_path, name')
      .eq('id', documentId)
      .single();
    if (docErr || !doc) return jsonResponse({ error: 'Documento no encontrado' }, 404);

    // Descargar PDF de Storage.
    const { data: file, error: dlErr } = await supabaseAdmin.storage
      .from('documents')
      .download(doc.file_path);
    if (dlErr || !file) throw dlErr ?? new Error('No se pudo descargar el PDF');

    const bytes = new Uint8Array(await file.arrayBuffer());
    const pdfBase64 = toBase64(bytes);

    // Claude lee el PDF directamente.
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 3000,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'document',
              source: {
                type: 'base64',
                media_type: 'application/pdf',
                data: pdfBase64,
              },
            },
            {
              type: 'text',
              text: `Genera entre 8 y 20 flashcards de estudio de ciberseguridad basadas en este documento.
Responde ÚNICAMENTE con JSON válido:
{ "flashcards": [ { "front": "", "back": "", "tags": [], "example_code": null } ] }`,
            },
          ],
        },
      ],
    });

    const textContent = response.content.find((c) => c.type === 'text');
    // @ts-ignore
    const parsed = parseJsonFromText(textContent?.text ?? '{}');
    const flashcards = parsed.flashcards ?? [];

    // Marcar documento como listo.
    await supabaseAdmin
      .from('documents')
      .update({ status: 'ready', ai_processed: true, updated_at: new Date().toISOString() })
      .eq('id', doc.id);

    return jsonResponse({ documentId: doc.id, flashcards });
  } catch (err) {
    console.error('process-pdf error:', err);
    return jsonResponse({ error: String(err) }, 500);
  }
});
