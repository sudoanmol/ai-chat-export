# AI Chat Export

Browser extension to export conversations from ChatGPT and Claude.ai as Markdown or plain text to clipboard. Works on Chrome and Firefox.

## Install

1. Clone the repo and build:

   ```sh
   git clone https://github.com/sudoanmol/ai-chat-export.git
   cd ai-chat-export
   pnpm install
   pnpm run build
   ```

2. Load the extension in your browser:

   **Chrome**
   1. Open `chrome://extensions`
   2. Enable **Developer mode** (top right toggle)
   3. Click **Load unpacked** and select the `ai-chat-export` folder

   **Firefox**
   1. Open `about:debugging#/runtime/this-firefox`
   2. Click **Load Temporary Add-on…**
   3. Select the `manifest.json` file in the `ai-chat-export` folder

3. Navigate to a ChatGPT or Claude conversation

## Usage

- Click the extension icon in the toolbar
- **Copy to Clipboard** — copies the conversation as plain text
- **Download Markdown** — downloads a `.md` file with full formatting

For ChatGPT, long and collapsed responses are exported from the complete message
markup rather than only the text currently visible in the viewport.

## Development

```sh
pnpm run dev     # watch mode
pnpm run build   # production build
```
