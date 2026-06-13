import ReactMarkdown from 'react-markdown';

export function WriteupViewer({ content }: { content: string }) {
  if (!content?.trim()) {
    return (
      <p className="text-sm text-text-muted">
        Este write-up aún no tiene contenido. Edítalo para documentar tu procedimiento.
      </p>
    );
  }
  return (
    <div className="prose-pw max-w-none">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}
