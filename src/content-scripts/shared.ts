import removeMarkdown from "remove-markdown";
import TurndownService from "turndown";

export interface Message {
  role: "user" | "assistant";
  content: string;
}

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
});

// Preserve code blocks with language annotation
turndown.addRule("fencedCodeBlock", {
  filter(node) {
    return (
      node.nodeName === "PRE" &&
      node.querySelector("code") !== null
    );
  },
  replacement(_content, node) {
    const code = (node as HTMLElement).querySelector("code");
    if (!code) return _content;
    const lang =
      Array.from(code.classList)
        .find((c) => c.startsWith("language-") || c.startsWith("lang-"))
        ?.replace(/^(language-|lang-)/, "") ?? "";
    return `\n\n\`\`\`${lang}\n${code.textContent?.trimEnd() ?? ""}\n\`\`\`\n\n`;
  },
});

export function htmlToMarkdown(html: string): string {
  return turndown.turndown(html);
}

export function messagesToMarkdown(
  messages: Message[],
  title: string,
  assistantName: string,
): string | null {
  if (messages.length === 0) return null;

  let md = `# ${title}\n\n`;

  for (const msg of messages) {
    const heading = msg.role === "user" ? "You" : assistantName;
    md += `## ${heading}\n\n${msg.content}\n\n---\n\n`;
  }

  return md.trimEnd();
}

export function messagesToPlainText(
  messages: Message[],
  title: string,
  assistantName: string,
): string | null {
  if (messages.length === 0) return null;

  const markdown = messagesToMarkdown(messages, title, assistantName);
  if (!markdown) return null;

  return removeMarkdown(markdown);
}

export function safeFilename(title: string): string {
  const safe = title.replace(/[^a-zA-Z0-9-_ ]/g, "").replace(/\s+/g, "-");
  const date = new Date().toISOString().slice(0, 10);
  return `${safe || "chat-export"}-${date}.md`;
}

export function listenForExport(
  extract: () => Message[],
  titleFn: () => string,
  assistantName: string,
) {
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.action !== "copy" && msg.action !== "download") return;

    const messages = extract();
    const title = titleFn();

    if (messages.length === 0) {
      sendResponse({ error: "No messages found. Are you on a conversation?" });
      return;
    }

    if (msg.action === "copy") {
      const plainText = messagesToPlainText(messages, title, assistantName);
      navigator.clipboard
        .writeText(plainText ?? "")
        .then(() => sendResponse({ success: true }))
        .catch(() => sendResponse({ error: "Clipboard write failed" }));
      return true; // keep channel open for async response
    }

    const markdown = messagesToMarkdown(messages, title, assistantName);
    sendResponse({ markdown, filename: safeFilename(title) });
  });
}
