# Doodlepop

A kid-friendly web app that turns drawing ideas into animated, step-by-step drawing videos with coloring saved for last.

**Live demo:** https://traverspinkerton.github.io/draw-steps/

## Features

- **Illustrated library:** Eight ready-made lessons across Animals, Food, Nature, and Fun Stuff.
- **Custom drawing prompts:** Describe an idea like _"a purple cat wearing a crown"_ or _"two aliens riding a tandem bicycle"_ using an 800+ subject on-device drawing dictionary.
- **Difficulty levels:** Switch between **Little Artist** (default), **Growing Artist**, and **Super Artist**.
- **Coloring last:** Every lesson draws the full outline first and reveals colors in the final step.
- **Interactive player:** Pause, scrub, step forward/back, replay individual steps, adjust speed (`0.5×`–`2×`), and save favorites in local storage.
- **Video export:** Download silent, captioned WebM videos directly in supported browsers (WebCodecs + Mediabunny).
- **Optional local AI engine:** When run locally alongside an OpenAI-compatible LLM server, **Hybrid**, **Fast AI**, and **Detailed AI** modes can generate original vector lessons for imaginative prompts.

## Getting started

```bash
npm ci
npm run dev
```

For a production build and local preview:

```bash
npm run build
npm run preview
```

To build for static hosting (without the local AI endpoint):

```bash
VITE_STATIC=1 npm run build
```

Run browser tests with Playwright:

```bash
npx playwright install chromium
npm test
```

## Optional local AI configuration

The local dev and preview servers expose `/api/illustrate`, which connects to any OpenAI-compatible server (such as oMLX, Ollama, or LM Studio). Configure via environment variables or `.env.local` (see [`.env.example`](.env.example)):

- `LOCAL_AI_URL` — OpenAI-compatible base URL (defaults to `http://127.0.0.1:8000/v1`).
- `LOCAL_AI_MODEL` — Model ID to use (optional; auto-detects the first model from `/v1/models` if omitted).
- `VITE_ALLOWED_HOSTS` — Comma-separated extra hostnames allowed by the Vite dev server.

Generated AI lessons are cached locally in `~/.cache/doodlepop` keyed by a hash of the prompt, difficulty, and mode.

## Attribution

The custom drawing dictionary uses [Twemoji](https://github.com/twitter/twemoji) graphics by Twitter and contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), adapted with outlines, colors, positioning, and animation. Subject names come from `emojibase-data`.
