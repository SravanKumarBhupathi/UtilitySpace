"use client";

import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Download, Copy, Check, Bold, Italic, Code, Link2, List, Heading2, Quote, Trash2 } from "lucide-react";

const SAMPLE_MD = `# Project Launch Notes

Welcome to **UtilitySpace Markdown Editor** — write clean documentation, blog drafts, or GitHub READMEs with instant live preview.

## Key Features
- **Zero Uploads**: Everything renders locally in your browser.
- *Fast Export*: Download as \`.md\` or clean \`.html\`.
- Supports \`inline code\`, blockquotes, and code blocks.

> Tip: Use the formatting toolbar above to insert Markdown syntax in one click.

\`\`\`js
const greet = (name) => \`Hello, \${name}!\`;
console.log(greet("World"));
\`\`\`
`;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderMarkdownToHtml(md: string): string {
  const codeBlocks: string[] = [];
  let text = md.replace(/```(\w*)\n([\s\S]*?)```/g, (_, _lang, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push(`<pre class="p-3 rounded-lg bg-muted border border-border overflow-x-auto text-xs font-mono my-3"><code>${escapeHtml(code.trimEnd())}</code></pre>`);
    return `__CODE_BLOCK_${idx}__`;
  });

  text = escapeHtml(text);

  const lines = text.split(/\r?\n/);
  const out: string[] = [];
  let inList = false;

  const formatInline = (line: string) =>
    line
      .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary underline">$1</a>');

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.startsWith("__CODE_BLOCK_")) {
      if (inList) { out.push("</ul>"); inList = false; }
      const idx = parseInt(line.replace("__CODE_BLOCK_", "").replace("__", ""), 10);
      out.push(codeBlocks[idx] || "");
      continue;
    }

    if (/^###\s+/.test(line)) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<h3>${formatInline(line.replace(/^###\s+/, ""))}</h3>`);
    } else if (/^##\s+/.test(line)) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<h2>${formatInline(line.replace(/^##\s+/, ""))}</h2>`);
    } else if (/^#\s+/.test(line)) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<h1>${formatInline(line.replace(/^#\s+/, ""))}</h1>`);
    } else if (/^>\s+/.test(line)) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<blockquote>${formatInline(line.replace(/^>\s+/, ""))}</blockquote>`);
    } else if (/^[-*]\s+/.test(line)) {
      if (!inList) { out.push("<ul>"); inList = true; }
      out.push(`<li>${formatInline(line.replace(/^[-*]\s+/, ""))}</li>`);
    } else if (line.trim() === "") {
      if (inList) { out.push("</ul>"); inList = false; }
    } else {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<p>${formatInline(line)}</p>`);
    }
  }
  if (inList) out.push("</ul>");
  return out.join("\n");
}

export default function MarkdownEditorPage() {
  const [markdown, setMarkdown] = useState(SAMPLE_MD);
  const [copiedHtml, setCopiedHtml] = useState(false);

  const renderedHtml = useMemo(() => renderMarkdownToHtml(markdown), [markdown]);
  const wordCount = useMemo(
    () => (markdown.trim() ? markdown.trim().split(/\s+/).length : 0),
    [markdown]
  );

  const insertSnippet = (snippet: string) => {
    setMarkdown((prev) => `${prev}\n${snippet}`);
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyHtml = () => {
    navigator.clipboard.writeText(renderedHtml);
    setCopiedHtml(true);
    setTimeout(() => setCopiedHtml(false), 2000);
  };

  const howToSteps = [
    "Type or paste Markdown into the left editor pane (or use the quick-insert toolbar).",
    "Review the formatted prose live in the right preview pane.",
    "Copy the clean HTML output or download your document as .md or .html.",
  ];

  const faqs = [
    {
      question: "Is my Markdown document saved or sent to any server?",
      answer:
        "No. All Markdown parsing and HTML generation happen 100% locally in your browser.",
    },
  ];

  return (
    <ToolLayout
      title="Online Markdown Editor & Live HTML Previewer"
      description="Write GitHub-style Markdown with instant split-screen live preview, formatting toolbar, and one-click .md / .html export."
      category="Text"
      howToSteps={howToSteps}
      faqs={faqs}
    >
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-card rounded-xl border border-border">
          <div className="flex flex-wrap items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => insertSnippet("## Heading")} className="h-8 px-2.5 text-xs">
              <Heading2 className="w-3.5 h-3.5 mr-1" /> H2
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertSnippet("**bold text**")} className="h-8 px-2.5 text-xs">
              <Bold className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertSnippet("*italic text*")} className="h-8 px-2.5 text-xs">
              <Italic className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertSnippet("- List item")} className="h-8 px-2.5 text-xs">
              <List className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertSnippet("> Blockquote")} className="h-8 px-2.5 text-xs">
              <Quote className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertSnippet("`code`")} className="h-8 px-2.5 text-xs">
              <Code className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertSnippet("[Link](https://utilityspace.online)")} className="h-8 px-2.5 text-xs">
              <Link2 className="w-3.5 h-3.5" />
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-secondary-text font-mono mr-2">{wordCount} words</span>
            <Button variant="outline" size="sm" onClick={copyHtml} className="h-8 text-xs">
              {copiedHtml ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
              Copy HTML
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadFile(markdown, "document.md", "text/markdown")}
              className="h-8 text-xs"
            >
              <Download className="w-3.5 h-3.5 mr-1" /> .MD
            </Button>
            <Button
              size="sm"
              onClick={() => downloadFile(renderedHtml, "document.html", "text/html")}
              className="h-8 text-xs"
            >
              <Download className="w-3.5 h-3.5 mr-1" /> .HTML
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setMarkdown("")} className="h-8 text-xs text-destructive">
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Split Editor */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="Write Markdown here..."
            className="w-full h-[520px] p-5 rounded-2xl border border-border bg-card font-mono text-xs sm:text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-primary"
          />

          <div className="w-full h-[520px] p-6 rounded-2xl border border-border bg-card overflow-y-auto">
            <div
              className="prose prose-slate dark:prose-invert prose-sm max-w-none prose-headings:font-heading prose-a:text-primary"
              dangerouslySetInnerHTML={{ __html: renderedHtml }}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
