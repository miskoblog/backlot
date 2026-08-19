# Backlot

The production office behind every Cinematic Sites AI client job — brief it, price it, run it.

A free bonus tool built to promote the Cinematic Sites AI launch (Aug 21–26, 2026). Three tabs, nine tools:

- **Storyboard** — turns a vague client ask into a demo-grade, paste-ready Cinematic Sites AI prompt (Scene Brief Generator, Style Descriptor Matcher, Module Coverage Checklist).
- **RateFrame** — turns a finished build into a priced, client-ready quote (Package Builder, Traditional-Cost Comparator, Client Quote Generator).
- **Callsheet** — gets the brief right up front and manages what comes back after delivery (Discovery Question Generator, Structured Brief Compiler, Revision Request Tracker).

## How it's built

Fully static — plain HTML/CSS/JS, no build step, no framework. No AI API calls, no backend, no accounts. Everything (briefs, quotes, revision history) is saved to the visitor's own browser via `localStorage` and never leaves the device.

## Access

This app is password-gated as a soft deterrent to keep it off search engines and out of casual hands — it is **not** real security. The password check runs entirely client-side (a SHA-256 hash comparison baked into `app.js`), so anyone with browser dev tools can bypass it. Don't rely on it to protect anything sensitive.

## Hosting

Deployed via GitHub Pages (see `.github/workflows/pages.yml`), served at the custom domain in `CNAME`.
