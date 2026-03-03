import { htmlToMarkdown, listenForExport, type Message } from "./shared";

function extractConversation(): Message[] {
  const messages: Message[] = [];

  // TODO: fill in selectors after inspecting Claude's DOM

  return messages;
}

function getTitle(): string {
  return document.title.trim() || "Claude Export";
}

listenForExport(extractConversation, getTitle, "Claude");
