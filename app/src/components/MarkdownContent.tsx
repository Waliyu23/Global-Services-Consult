import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Renders admin-written Markdown. Raw HTML in the source is NOT rendered
// (react-markdown escapes it) and unsafe URLs such as `javascript:` are
// stripped by its default URL transform, so content cannot inject scripts.
const components: Components = {
  a: ({ href, children }) => {
    const isExternal = typeof href === 'string' && /^https?:\/\//i.test(href);
    return (
      <a href={href} {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    );
  },
  img: ({ src, alt }) => <img src={typeof src === 'string' ? src : undefined} alt={alt ?? ''} loading="lazy" />,
};

export default function MarkdownContent({ children, className = '' }: { children: string; className?: string }) {
  return (
    <div className={`gsc-prose ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
