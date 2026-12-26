# ♿ Accessibility Statement

<p align="center">
  <strong>Civic infrastructure tools must be usable by every citizen and policymaker — without barriers.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Target-WCAG%202.1%20AA-06D6A0?style=flat-square" alt="WCAG 2.1 AA Target">
  <img src="https://img.shields.io/badge/Languages-EN%20|%20PT%20|%20RU%20|%20ZH%20|%20HI-2563EB?style=flat-square" alt="Multilingual Support">
  <img src="https://img.shields.io/badge/Layout-Desktop%20%26%20Mobile%20Responsive-10B981?style=flat-square" alt="Responsive Layout">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="MIT License"></a>
</p>

---

## 📌 Quick Navigation

- [Our Commitment](#-our-commitment)
- [Accessibility Features Built In](#-accessibility-features-built-in)
- [Keyboard & Alternative Input Guide](#-keyboard--alternative-input-guide)
- [Mobile & Low-Bandwidth Design](#-mobile--low-bandwidth-design)
- [Known Limitations & Roadmap](#-known-limitations--roadmap)
- [Accessibility Checklist for Contributors](#-accessibility-checklist-for-contributors)
- [Feedback & Reporting Barriers](#-feedback--reporting-barriers)

---

## 🌟 Our Commitment

**NagarikBRICS** is built as a Digital Public Good aimed at serving diverse communities across BRICS nations. We strive to align our dashboard with the **Web Content Accessibility Guidelines (WCAG) 2.1 Level AA** so people using keyboards, screen readers, touchscreens, or different languages can navigate and contribute comfortably.

---

## ✅ Accessibility Features Built In

| Category | What NagarikBRICS Provides |
| :--- | :--- |
| **Semantic HTML Structure** | Clear landmark elements (`<header>`, `<nav>`, `<main>`, `<aside>`, `<table>`) for easy screen-reader navigation. |
| **Descriptive Labels** | `aria-label` attributes on interactive controls including the mobile menu button, sidebar close button, mobile tab bar, Leaflet map container, and latitude/longitude fields. |
| **Alternative to Map Clicking** | Users who cannot click on the Leaflet map can type exact decimal coordinates directly into the **Latitude** and **Longitude** input fields (`step="any"`). |
| **Multilingual Support** | Built-in language toggles (`EN`, `PT`, `RU`, `ZH`, `HI`) for BRICS languages and multilingual feedback ingestion powered by Gemini. |
| **Clear Visual Hierarchy** | High-contrast light theme with readable `Inter` typography, clear spacing, and text badges alongside color indicators (e.g., status badges like `planned`, `in progress`, `complete`). |
| **Responsive & Touch-Friendly** | Dedicated mobile tab bar, slide-out navigation drawer, horizontally scrollable data tables, and `16px` mobile form inputs (preventing accidental iOS auto-zoom). |

---

## ⌨️ Keyboard & Alternative Input Guide

| Action | How to Use Without a Mouse |
| :--- | :--- |
| **Move between controls** | Press `Tab` (forward) or `Shift + Tab` (backward) |
| **Activate buttons / links** | Press `Enter` or `Space` |
| **Set feedback location** | Type exact coordinates in the **Lat** and **Lng** inputs (the map pin updates automatically) |
| **Submit simulated feedback** | Fill the feedback textarea and press `Enter` on the **Submit** button |
| **Open / send AI chat** | Tab to the chat button, press `Enter`, type your question, and press `Enter` to send |

---

## 📱 Mobile & Low-Bandwidth Design

- Works smoothly across desktop, tablet, and phone viewports (responsive layouts at `<= 900px` and `<= 480px`).
- Lightweight Vanilla HTML5, CSS3, and ES6 JavaScript — no heavy frontend frameworks required.
- Tables scroll smoothly inside `.table-responsive` containers so content is never clipped off-screen.

---

## 🚧 Known Limitations & Roadmap

We believe in being honest about what we are still improving:

| Area | Status | Planned Improvement |
| :--- | :---: | :--- |
| **Skip-to-content link** | 🔜 Planned | Add a keyboard-visible "Skip to main dashboard" link at the top of `index.html`. |
| **Live status announcements** | 🔜 Planned | Add `aria-live="polite"` to `#sim-status` and `#chat-messages` so screen readers announce updates automatically. |
| **Focus management in modals/drawers** | 🔜 Planned | Trap keyboard focus inside the mobile sidebar drawer and AI chat widget, and support closing with `Escape`. |
| **Sentiment chart text summary** | 🔜 Planned | Add a `role="img"` + descriptive `aria-label` or numeric legend to the Global Sentiment ring chart. |
| **Visible focus rings** | 🔜 Planned | Ensure consistent, high-contrast `:focus-visible` outlines across all custom buttons and links. |
| **Leaflet keyboard navigation** | ⚠️ Partial | Leaflet supports panning/zooming with arrow and `+/-` keys once focused; text coordinate inputs provide full fallback for pin placement. |

---

## 🧪 Accessibility Checklist for Contributors

When opening a Pull Request that touches `services/frontend-ui/`:

- [ ] Use semantic HTML elements (`<button>`, `<a>`, `<nav>`, `<table>`) instead of clickable `<div>` elements.
- [ ] Add clear `aria-label` or visible `<label>` elements to every icon button and form input.
- [ ] Never convey status using color alone — pair colors with clear text or icons.
- [ ] Test layout and scrolling on both desktop and narrow mobile screens (`~375px` width).
- [ ] Confirm new controls are reachable and usable with the keyboard (`Tab`, `Enter`, `Space`).

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full contribution workflow.

---

## 💬 Feedback & Reporting Barriers

If you encounter an accessibility barrier or have an idea to make NagarikBRICS easier to use, we want to hear from you:

- **Open an Issue:** Use the [GitHub Issues](https://github.com/Kishan-shah12/nagarik-brics/issues) page and include:
  - The page/section where you ran into trouble
  - What assistive technology, browser, or device you were using
  - What you expected to happen
- **Contact the Maintainer:** **Kishan Sah** — [LinkedIn](https://www.linkedin.com/in/kishan-sah-b97a73315/) · [GitHub](https://github.com/Kishan-shah12)

We aim to acknowledge accessibility reports within **5 business days**.

---

<p align="center">
  <em>Copyright (c) 2026 <a href="https://www.linkedin.com/in/kishan-sah-b97a73315/">Kishan Sah</a> · Released under the <a href="LICENSE">MIT License</a></em>
</p>
