import { htmlToMarkdown, listenForExport, type Message } from "./shared";

function extractConversation(): Message[] {
  const messages: Message[] = [];
  const turns = document.querySelectorAll<HTMLElement>(
    "article[data-testid^='conversation-turn-']",
  );

  for (const turn of turns) {
    const userEl = turn.querySelector<HTMLElement>(
      "[data-message-author-role='user']",
    );
    if (userEl) {
      // Collect file attachment names
      const attachments = turn.querySelectorAll<HTMLElement>(
        "[role='group'][aria-label]",
      );
      let content = "";
      if (attachments.length > 0) {
        const names = Array.from(attachments).map(
          (el) => `📎 ${el.getAttribute("aria-label")}`,
        );
        content += names.join("\n") + "\n\n";
      }

      const bubble = userEl.querySelector<HTMLElement>(".whitespace-pre-wrap");
      if (bubble) {
        content += bubble.textContent?.trim() ?? "";
      }

      if (content) {
        messages.push({ role: "user", content });
      }
      continue;
    }

    const assistantEl = turn.querySelector<HTMLElement>(
      "[data-message-author-role='assistant']",
    );
    if (assistantEl) {
      const prose = assistantEl.querySelector<HTMLElement>(".markdown.prose");
      if (prose) {
        messages.push({
          role: "assistant",
          content: htmlToMarkdown(prose.innerHTML),
        });
      }
    }
  }

  return messages;
}

function getTitle(): string {
  return document.title.replace(/ \| ChatGPT$/, "").trim() || "ChatGPT Export";
}

listenForExport(extractConversation, getTitle, "ChatGPT");
