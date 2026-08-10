import { htmlToMarkdown, listenForExport, type Message } from "./shared";

const MESSAGE_SELECTOR =
  "[data-message-author-role='user'], [data-message-author-role='assistant']";

function elementToMarkdown(element: HTMLElement): string {
  const clone = element.cloneNode(true) as HTMLElement;

  // ChatGPT renders controls such as "Copy" inside code-block markup. They are
  // useful in the UI, but are not part of the conversation content.
  clone
    .querySelectorAll("button, [role='button'], [aria-hidden='true']")
    .forEach((node) => node.remove());

  return htmlToMarkdown(clone.innerHTML).trim();
}

function getUserContent(userElement: HTMLElement): string {
  const contentElement = userElement.querySelector<HTMLElement>(
    "[data-testid='collapsible-user-message-content'], " +
      "[data-testid='conversation-turn-user-message'], " +
      ".whitespace-pre-wrap",
  );

  if (contentElement) {
    return elementToMarkdown(contentElement);
  }

  return userElement.textContent?.trim() ?? "";
}

function getAssistantContent(assistantElement: HTMLElement): string {
  const contentElement = assistantElement.querySelector<HTMLElement>(
    ".markdown.prose, .markdown",
  );

  if (contentElement) {
    return elementToMarkdown(contentElement);
  }

  return assistantElement.textContent?.trim() ?? "";
}

function extractConversation(): Message[] {
  const messages: Message[] = [];
  const seenMessageIds = new Set<string>();
  const messageElements =
    document.querySelectorAll<HTMLElement>(MESSAGE_SELECTOR);

  for (const messageElement of messageElements) {
    const messageId = messageElement.dataset.messageId;
    if (messageId && seenMessageIds.has(messageId)) continue;
    if (messageId) seenMessageIds.add(messageId);

    const role = messageElement.dataset.messageAuthorRole;
    if (role === "user") {
      // Collect file attachment names
      const attachments = messageElement.querySelectorAll<HTMLElement>(
        "[role='group'][aria-label]",
      );
      let content = "";
      if (attachments.length > 0) {
        const names = Array.from(
          new Set(
            Array.from(attachments)
              .map((element) => element.getAttribute("aria-label")?.trim())
              .filter((name): name is string => Boolean(name)),
          ),
        ).map((name) => `📎 ${name}`);
        content += names.join("\n") + "\n\n";
      }

      content += getUserContent(messageElement);

      if (content.trim()) {
        messages.push({ role: "user", content: content.trim() });
      }
      continue;
    }

    if (role === "assistant") {
      const content = getAssistantContent(messageElement);
      if (content) messages.push({ role: "assistant", content });
    }
  }

  return messages;
}

function getTitle(): string {
  return document.title.replace(/ \| ChatGPT$/, "").trim() || "ChatGPT Export";
}

listenForExport(extractConversation, getTitle, "ChatGPT");
