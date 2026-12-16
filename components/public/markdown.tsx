import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeHighlight from "rehype-highlight"
import rehypeSlug from "rehype-slug"

export function Markdown({ children }: { children: string }) {
  return <div className="prose prose-neutral max-w-none prose-headings:font-display prose-a:text-[#a8442d] prose-a:break-words prose-pre:max-w-full prose-pre:overflow-x-auto prose-img:h-auto prose-img:max-w-full min-w-0 break-words"><ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug, rehypeHighlight]}>{children}</ReactMarkdown></div>
}
