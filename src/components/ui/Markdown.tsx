import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/** Links to our own site open in place; anything else opens in a new tab. */
const isOwnSite = (href: string) => href.startsWith('/') || /^https:\/\/(www\.)?ilesure\.com(\/|$)/i.test(href);

/**
 * A blog post or job description written in the admin console.
 *
 * Raw HTML is never rendered (`skipHtml`), and react-markdown drops unsafe link addresses
 * such as `javascript:`, so nothing typed in the admin console can run as code here.
 * Pictures inside the text are not shown: the cover image is the post's picture, and an
 * image from an arbitrary address would be refused by the site's security policy anyway.
 */
export function MarkdownContent({ source }: { source: string }) {
  return (
    <div className="text-brown text-base sm:text-lg leading-relaxed break-words">
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          // The page title is the only h1; headings in the text start one level down.
          h1: ({ children }) => <h2 className="text-2xl sm:text-3xl font-extrabold text-brown mt-10 mb-4">{children}</h2>,
          h2: ({ children }) => <h2 className="text-2xl sm:text-3xl font-extrabold text-brown mt-10 mb-4">{children}</h2>,
          h3: ({ children }) => <h3 className="text-xl font-bold text-brown mt-8 mb-3">{children}</h3>,
          h4: ({ children }) => <h4 className="text-lg font-bold text-brown mt-6 mb-2">{children}</h4>,
          p: ({ children }) => <p className="my-4">{children}</p>,
          ul: ({ children }) => <ul className="list-disc pl-6 my-4 space-y-2 marker:text-mustard">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-6 my-4 space-y-2 marker:text-mustard marker:font-bold">{children}</ol>,
          strong: ({ children }) => <strong className="font-bold text-brown-dark">{children}</strong>,
          a: ({ href = '', children }) =>
            isOwnSite(href) ? (
              <a href={href} className="font-semibold text-brown underline decoration-mustard decoration-2 underline-offset-2 hover:text-brown-dark">{children}</a>
            ) : (
              <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-brown underline decoration-mustard decoration-2 underline-offset-2 hover:text-brown-dark">{children}</a>
            ),
          blockquote: ({ children }) => (
            <blockquote className="my-6 border-l-4 border-mustard bg-mustard-50 rounded-r-clay-sm px-5 py-3 text-brown-light">{children}</blockquote>
          ),
          code: ({ children }) => <code className="px-1.5 py-0.5 rounded bg-cream-200 text-brown text-[0.9em]">{children}</code>,
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto rounded-clay-sm border border-cream-200">
              <table className="w-full text-left border-collapse text-sm sm:text-base">{children}</table>
            </div>
          ),
          th: ({ children }) => <th className="px-4 py-3 font-bold text-brown bg-cream border-b border-cream-200">{children}</th>,
          td: ({ children }) => <td className="px-4 py-3 border-b border-cream-100">{children}</td>,
          hr: () => <hr className="my-10 border-cream-200" />,
          img: () => null,
        }}
      >
        {source}
      </Markdown>
    </div>
  );
}
