# STORYLAB AI

Initial Astro (JavaScript) project setup for **STORYLAB AI**.

## Stack

- **Astro** (`6.x`, JavaScript)
- **Tailwind CSS** (`4.x` via `@tailwindcss/vite`)
- **Lucide Icons** (`@lucide/astro`)

## Project Structure

```text
public/              Static public assets (favicon, etc.)
src/
  assets/            Images and media processed by Astro
  components/        Reusable UI components
  data/              Static data and configuration
  layouts/           Shared page layouts
  lib/               Utility functions and helpers
  pages/             File-based routes
  styles/            Global styles and Tailwind configuration
astro.config.mjs     Astro & Vite plugin configuration
jsconfig.json        JavaScript path alias (@/* -> src/*)
```

## Commands

| Command           | Action                                       |
| ----------------- | -------------------------------------------- |
| `npm install`     | Install dependencies                         |
| `npm run dev`     | Start local dev server at `localhost:4321`   |
| `npm run build`   | Build production site into `./dist/`         |
| `npm run preview` | Preview the production build locally         |
