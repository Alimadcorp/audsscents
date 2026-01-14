interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className = "" }: MarkdownRendererProps) {
  // Simple markdown parser for basic formatting
  const parseMarkdown = (text: string): string => {
    return (
      text
        // Bold text **text**
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        // Italic text *text*
        .replace(/\*(.*?)\*/g, "<em>$1</em>")
        // Headers # ## ###
        .replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>')
        .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold mt-6 mb-3">$1</h2>')
        .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mt-8 mb-4">$1</h1>')
        // Line breaks
        .replace(/\n/g, "<br>")
        // Lists - (dash)
        .replace(/^- (.*$)/gim, '<li class="ml-4">• $1</li>')
        // Links [text](url)
        .replace(
          /\[([^\]]+)\]$$([^)]+)$$/g,
          '<a href="$2" class="text-teal-600 hover:underline" target="_blank" rel="noopener noreferrer">$1</a>',
        )
    )
  }

  return (
    <div
      className={`prose prose-sm max-w-none ${className}`}
      dangerouslySetInnerHTML={{ __html: parseMarkdown(content) }}
    />
  )
}
