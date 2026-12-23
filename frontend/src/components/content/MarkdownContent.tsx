import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/** Longer texts from the database. Rendered on the server, so visitors download no Markdown parser. */
export default function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="story">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{ a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer">{children}</a> }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
