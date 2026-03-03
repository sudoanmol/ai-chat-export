import { htmlToMarkdown, listenForExport, type Message } from "./shared";

function extractConversation(): Message[] {
  const messages: Message[] = [];
  const turns = document.querySelectorAll<HTMLElement>(
    "[data-test-render-count]",
  );

  for (const turn of turns) {
    const userEl = turn.querySelector<HTMLElement>(
      "[data-testid='user-message']",
    );
    if (userEl) {
      const paragraphs = userEl.querySelectorAll<HTMLElement>(
        "p.whitespace-pre-wrap",
      );
      const content = Array.from(paragraphs)
        .map((p) => p.textContent?.trim() ?? "")
        .filter(Boolean)
        .join("\n\n");

      if (content) {
        messages.push({ role: "user", content });
      }
      continue;
    }

    const assistantEl = turn.querySelector<HTMLElement>(
      ".font-claude-response .standard-markdown",
    );
    if (assistantEl) {
      messages.push({
        role: "assistant",
        content: htmlToMarkdown(assistantEl.innerHTML),
      });
    }
  }

  return messages;
}

function getTitle(): string {
  return document.title.replace(/ - Claude$/, "").trim() || "Claude Export";
}

listenForExport(extractConversation, getTitle, "Claude");
