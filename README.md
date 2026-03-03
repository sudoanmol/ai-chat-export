# AI Chat Export

Chrome extension to export conversations from ChatGPT and Claude.ai as Markdown or plain text to clipboard.

## Install

1. Clone the repo and build:

   ```sh
   git clone https://github.com/sudoanmol/ai-chat-export.git
   cd ai-chat-export
   pnpm install
   pnpm run build
   ```

2. Open `chrome://extensions` in Chrome
3. Enable **Developer mode** (top right toggle)
4. Click **Load unpacked** and select the `ai-chat-export` folder
5. Navigate to a ChatGPT or Claude conversation

## Usage

- Click the extension icon in the toolbar
- **Copy to Clipboard** — copies the conversation as plain text
- **Download Markdown** — downloads a `.md` file with full formatting

## Development

```sh
pnpm run dev     # watch mode
pnpm run build   # production build
```
