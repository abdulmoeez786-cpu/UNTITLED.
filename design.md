# UNTITLED. — Design & UI System Documentation

## 1. Design Identity
**UNTITLED.** is a minimalist, obsidian-themed client-side file-organizing web application built with pure HTML5, CSS3, and Vanilla JavaScript. The interface is designed to feel like a focused desktop utility—clean, restrained, and free of visual clutter.

---

## 2. Color System
All colors are defined as CSS custom properties in `css/style.css`:

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg-primary` | `#000000` | Pure jet-black application background and video stage |
| `--bg-surface` | `rgba(16, 16, 18, 0.75)` | Glassmorphic panels, cards, and dock |
| `--bg-surface-elevated` | `rgba(24, 24, 27, 0.85)` | Hover/active panel states |
| `--border-subtle` | `rgba(255, 255, 255, 0.08)` | Thin, understated panel and card borders |
| `--border-hover` | `rgba(163, 230, 53, 0.35)` | Muted neon-green border highlight on hover/active |
| `--text-primary` | `#ffffff` | Headings, primary labels, and active states |
| `--text-secondary` | `#a1a1aa` | Supporting descriptions, subtitles, and metadata |
| `--text-muted` | `#71717a` | Secondary hints, format notes, and empty-state copy |
| `--accent-primary` | `#a3e635` | Muted neon-green accent (brand dot, eyebrow, progress bar, active indicators) |
| `--accent-soft` | `rgba(163, 230, 53, 0.12)` | Subtle green tint for info banners and badges |

---

## 3. Ambient Lighting & Glassmorphism
- **Ambient Background Lights (`.ambient-glow`):** A fixed, non-interactive full-viewport layer (`z-index: 0`, `pointer-events: none`) using three layered radial gradients:
  - Top-left: `radial-gradient(circle at 15% 15%, rgba(163, 230, 53, 0.22) 0%, transparent 45%)`
  - Bottom-right: `radial-gradient(circle at 85% 80%, rgba(163, 230, 53, 0.16) 0%, transparent 48%)`
  - Center: `radial-gradient(circle at 50% 50%, rgba(163, 230, 53, 0.06) 0%, transparent 60%)`
- **Glassmorphism:** Panels, the sticky header, and the floating bottom dock use translucent dark surfaces paired with `backdrop-filter: blur(14px)`–`blur(20px)` and `1px solid var(--border-subtle)` borders.

---

## 4. Typography
Loaded via Google Fonts in `index.html`:
- **Display Font (`--font-display`):** `'Unbounded', sans-serif`
  - Brand wordmark (`UNTITLED.`): `1.5rem`, `font-weight: 700`, `letter-spacing: -0.02em`
  - Main hero heading (`Your files. Finally in order.`): `clamp(2.75rem, 5.2vw, 4.1rem)`, `font-weight: 600`, `line-height: 1.15`, `letter-spacing: -0.03em`
  - Section & panel headings: `1rem`–`1.5rem`
- **Body Font (`--font-body`):** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
  - Used for descriptions, buttons, file rows, badges, and progress metadata.

---

## 5. Layout & Single-Panel Flow
The application uses a single-page, single-panel-at-a-time architecture inside `.app-main` (`max-width: 960px`, centered):

1. **Header (`.app-header`):** Sticky translucent bar (`rgba(0, 0, 0, 0.72)`, `backdrop-filter: blur(14px)`) with the centered `UNTITLED.` wordmark.
2. **Stage 1 — Home (`#home`, `.hero-grid`):** 2-column grid (`1fr 1.15fr`):
   - **Left Column (`.welcome-section`):** `SMART FILE ORGANIZATION` eyebrow, `Your files. Finally in order.` heading, and supporting subtitle.
   - **Right Column (`.upload-panel`):** Drag & Drop zone with upload icon, `Browse Files`, and `Browse Folders` buttons.
3. **Stage 2 — Receiving (`#receiving-stage`):** Centered spinner panel (`Receiving files...`) shown briefly while files are queued.
4. **Stage 3 — Your Files (`#selected-files-panel`):** Scrollable file list (`max-height: 320px`) with file-type icons, names, relative paths, extension badges, formatted sizes, individual remove buttons, `+ Add More Files`, `Clear All`, and `Organize Files`.
5. **Stage 4 — Organizing (`#organizing-stage`):** 16:9 jet-black video stage (`assets/videos/animation.mp4` with `object-fit: contain`) and real-time progress bar (`0%`–`100%`, processed/total count, current file & category).
6. **Stage 5 — Results (`#results`):** 3 metric cards (`Total Files`, `Total Size`, `Categories Found`), 6 category cards (`Documents`, `Images`, `Videos`, `Audio`, `Archives`, `Others`), `UNTITLED_ORGANIZED/` folder-tree preview, `Download ZIP`, and optional `Save to Folder`.

---

## 6. Contextual Floating Bottom Dock
- **At Start (`#home`):** Hidden.
- **During Receiving / Your Files / Organizing:** Visible with **only `Home`** (resets to `#home` and clears selection).
- **At Results (`#results`):** Visible with **`Home` + `Results`**.

---

## 7. Animations & Motion
Defined in `css/animations.css`:
- **Brand Wipe (`@keyframes wipeIn`):** Each character of `UNTITLED.` animates sequentially (`0.05s` to `0.61s` delay) using `clip-path: inset(0 100% 0 0)` → `inset(0 0 0 0)`.
- **Entrance (`@keyframes fadeUp`):** Subtle `12px` upward fade-in on load.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables animations and transitions for accessibility.

---

## 8. Responsive Behavior
Defined in `css/responsive.css`:
- **Tablet (`<= 1024px`):** Category grid switches to 2 columns; padding tightens.
- **Mobile (`<= 768px`):** `.hero-grid`, `.metrics-grid`, and `.categories-grid` stack into 1 column; `.results-header` stacks vertically.
- **Small Mobile (`<= 480px`):** Compact padding, hidden file extension badges on rows to preserve space, and full-width-constrained floating dock.
