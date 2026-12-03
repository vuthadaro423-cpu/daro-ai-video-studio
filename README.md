# DARO AI VIDEO STUDIO — Telegram Mini App MVP

## Included
- Khmer / English language selector
- Five-step starter workflow
- Gemini-powered script and storyboard JSON generation
- Voiceover file preview
- Basic HTML Canvas demo recording to WebM
- Telegram Mini App initData validation on the backend
- Health endpoint and basic per-IP rate limiting

## Requirements
- Node.js 20+
- Telegram Bot created with @BotFather
- Gemini API key supplied by each user
- HTTPS hosting for Telegram Mini Apps

## Run locally
1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env`.
3. Run `npm install`.
4. Run `npm start`.
5. For local-only testing set `ALLOW_DEV_AUTH=true` in `.env`.

## Production
- Set `BOT_TOKEN` in your hosting provider's secret environment variables.
- Set `APP_URL` to the deployed HTTPS URL.
- Set `ALLOW_DEV_AUTH=false` and `NODE_ENV=production`.
- Do not commit `.env` or share your bot token.
- Configure the Telegram bot's Mini App URL through BotFather / Telegram settings.

## Important MVP limitations
This is a starter MVP, not a finished production video editor. The Canvas export is a simple demo scene, not a full storyboard animation engine. Voiceover timing is not automatically aligned word-by-word. There is no database, user account system, billing, or production-grade moderation. Install dependencies and test deployment before inviting public users.
