# Telegram Bot Setup Guide (Phase 5 — Mobile Approvals)

Telegram is enabled first because it is instant and free (WhatsApp will be added once Meta Business verification is complete).

1. Open Telegram and search for **`@BotFather`**.
2. Send `/newbot`, choose a name (e.g., `SMD Approval Bot`), and a unique username ending in `bot`.
3. Copy the **HTTP API Bot Token** and paste it into `SMD/env/.env`:
   ```env
   TELEGRAM_BOT_TOKEN="your-bot-token"
   ```
4. Start a chat with your new bot and send any message (e.g., `hello`).
5. Find your **Chat ID** via `https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates` (or `@userinfobot`).
6. Enter your **Chat ID** in **Dashboard → Mobile Approvals (Telegram) → Connect**.
7. Import `SMD/n8n-workflows/telegram-approval-workflow.json` into your local n8n instance.
