const statusEl = document.getElementById("status") as HTMLParagraphElement;
const actionsEl = document.getElementById("actions") as HTMLDivElement;
const feedbackEl = document.getElementById("feedback") as HTMLParagraphElement;
const btnCopy = document.getElementById("btn-copy") as HTMLButtonElement;
const btnDownload = document.getElementById("btn-download") as HTMLButtonElement;

function showFeedback(message: string, isError = false) {
  feedbackEl.textContent = message;
  feedbackEl.classList.remove("hidden", "error");
  if (isError) feedbackEl.classList.add("error");
  setTimeout(() => feedbackEl.classList.add("hidden"), 2500);
}

async function sendAction(action: "copy" | "download") {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  try {
    const response = await chrome.tabs.sendMessage(tab.id, { action });
    if (response?.error) {
      showFeedback(response.error, true);
      return;
    }

    if (action === "copy" && response?.plainText) {
      await navigator.clipboard.writeText(response.plainText);
      showFeedback("Copied to clipboard ✓");
    } else if (action === "download" && response?.markdown) {
      const blob = new Blob([response.markdown], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = response.filename || "chat-export.md";
      a.click();
      URL.revokeObjectURL(url);
      showFeedback("Downloaded ✓");
    }
  } catch {
    showFeedback("Could not connect to page. Try refreshing.", true);
  }
}

btnCopy.addEventListener("click", () => sendAction("copy"));
btnDownload.addEventListener("click", () => sendAction("download"));

(async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab?.url ?? "";

  if (url.includes("chatgpt.com") || url.includes("chat.openai.com")) {
    statusEl.textContent = "ChatGPT detected";
    actionsEl.classList.remove("hidden");
  } else if (url.includes("claude.ai")) {
    statusEl.textContent = "Claude detected";
    actionsEl.classList.remove("hidden");
  } else {
    statusEl.textContent = "Open a ChatGPT or Claude conversation to export.";
  }
})();
