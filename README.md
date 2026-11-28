# Fern — Every Tap Regrows a Reef (demo)

An original rebuild inspired by SmartDuke Technologies Facebook reel 24
("Every tap regrows", 247 views) — an interactive ocean/reef conservation
site for the "Fern" template, tagline "Every tap regrows a reef", with a
"Get the Reef card" call to action.

**Honest caveat: cover-frame-only build.** The reel was only visible as a
grid thumbnail behind Facebook's login wall, so this site is a faithful
interpretation of the type of site shown (an interactive reef you regrow by
tapping, plus a supporter card), not a frame-by-frame copy. No source code,
images, or assets were copied from anyone; all code was written for this
project and all visuals are CSS/SVG only (no photos).

## What it does

- Interactive reef scene (CSS/SVG corals, fish, bubbles, light rays) that
  starts sparse and bleached — grey, pale water, almost no fish. **Every
  tap anywhere on the reef plants a coral where you touched** (branch, fan,
  tube or brain coral in bright colours) and every third tap brings a fish
  home. A "reef health" meter climbs 2% per tap (50 taps to 100%) through
  four stages — Bleached → Recovering → Thriving → Flourishing — and the
  water visibly brightens, the bleached base corals fade, and more fish
  swim in as the stage rises. Progress (taps + planted corals) is saved in
  localStorage, so the reef survives a reload; a confirmed "Start over"
  button resets it.
- "Get the Reef card" — a supporter-card generator: enter your name (saved
  in localStorage) and the card shows your name, reef health %, corals
  planted and taps, with a copy-to-clipboard button for the card text.
- Donations (demo, clearly labeled): $5 / $15 / $30 / $50 tiers, each with
  what it does, and a one-time/monthly toggle (monthly shows a per-month
  note). Picking a tier and tapping the demo donate button shows a demo
  confirmation with a demo reference number. **No payment is taken.**
- Marine-life guide: six creatures (clownfish, sea turtle, coral polyp,
  seahorse, reef shark, octopus) — click one for a fact card with habitat,
  diet and conservation status.
- Stats section (demo figures, labeled as demo), how-it-works section
  (Tap → Watch it regrow → Share your card), and footer.
- Header with EN/عربي language switcher with full RTL for Arabic and a
  saved language preference.

## Stack

React 19 + TypeScript + Vite + Tailwind CSS v4, `@phosphor-icons/react`.
Bilingual locales in `locales/en/common.json` and `locales/ar/common.json`
with exact key parity (120 keys each).

## Run

```bash
npm run build   # tsc + vite
npm run dev     # local dev server
```

Local build only — not pushed to GitHub, not deployed to Vercel.
