# 🤝 Contributing to NagarikBRICS

<p align="center">
  <strong>Thank you for helping improve civic infrastructure intelligence across BRICS nations!</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="MIT License"></a>
  <a href="CODE_OF_CONDUCT.md"><img src="https://img.shields.io/badge/Code%20of%20Conduct-Contributor%20Covenant-06D6A0?style=flat-square" alt="Code of Conduct"></a>
  <a href="SECURITY.md"><img src="https://img.shields.io/badge/Security-Policy-DC2626?style=flat-square" alt="Security Policy"></a>
  <a href="CONTRIBUTORS.md"><img src="https://img.shields.io/badge/Contributors-Welcome-2563EB?style=flat-square" alt="Contributors Welcome"></a>
</p>

Whether you are fixing a typo, improving documentation, strengthening security, or building a new feature, **every contribution counts**. This guide keeps everything simple and easy to follow.

---

## 📌 Table of Contents

- [Before You Start](#-before-you-start)
- [How to Contribute](#-how-to-contribute)
- [Project Architecture Map](#-project-architecture-map)
- [Local Development & Testing](#-local-development--testing)
- [Coding & Header Standards](#-coding--header-standards)
- [Commit Message Format](#-commit-message-format)
- [Contributor Rights & Licensing](#-contributor-rights--licensing)
- [Questions & Support](#-questions--support)

---

## ✅ Before You Start

1. Read our [Code of Conduct](CODE_OF_CONDUCT.md) — we keep this space respectful, inclusive, and constructive.
2. Check existing [Issues](https://github.com/Kishan-shah12/nagarik-brics/issues) and [Pull Requests](https://github.com/Kishan-shah12/nagarik-brics/pulls) to avoid duplicate work.
3. For **security vulnerabilities**, do **not** open a public issue. Follow [SECURITY.md](SECURITY.md) instead.
4. For large features or architecture changes, open an issue first using the Feature Request template so we can align on design before you spend time coding.

---

## 🚀 How to Contribute

```text
Fork Repo  ──▶  Create Branch  ──▶  Make Changes  ──▶  Run Checks  ──▶  Open Pull Request
```

1. **Fork the repository** on GitHub.
2. **Clone your fork locally:**
   ```bash
   git clone https://github.com/<your-username>/nagarik-brics.git
   cd nagarik-brics
   ```
3. **Create a focused feature branch:**
   ```bash
   git checkout -b feat/short-description
   # or: fix/short-description, docs/short-description, security/short-description
   ```
4. **Make your changes** and keep each Pull Request focused on one logical goal.
5. **Run the relevant checks/tests** (see [Local Development & Testing](#-local-development--testing)).
6. **Commit and push:**
   ```bash
   git add .
   git commit -m "feat(frontend): add clear description of change"
   git push origin feat/short-description
   ```
7. **Open a Pull Request** using the built-in [PR Template](.github/PULL_REQUEST_TEMPLATE.md).

---

## 🗺️ Project Architecture Map

| Directory | Stack | Purpose |
| :--- | :--- | :--- |
| `services/frontend-ui/` | HTML5, CSS3, Vanilla ES6 JS, Leaflet | Policymaker dashboard, interactive map, Citizen Simulator, AI chat widget |
| `services/java-ingestion/` | Java 21, Spring Boot 3.3.2, Maven | High-throughput feedback ingestion gateway with strict DTO validation |
| `services/python-ai-core/` | Python 3.11, FastAPI, Pydantic v2, Gemini | Multilingual NLP, hotspot clustering, and 1:1 project recommendations |
| `api/` | Vercel Python Runtime | Lightweight serverless AI assistant endpoint (`/api/chat`) |

---

## 🧪 Local Development & Testing

Before opening a Pull Request, run checks for the areas you changed:

### Frontend (`services/frontend-ui`)
```bash
node --check services/frontend-ui/js/app.js
node --check services/frontend-ui/js/security.js
node services/frontend-ui/tests/test_runner.js
```

### Python AI Core & Serverless API
```bash
python3 -m py_compile api/index.py services/python-ai-core/app/*.py
```

### Java Ingestion (`services/java-ingestion`)
```bash
cd services/java-ingestion
mvn test
```

### Full Stack (Docker Compose)
```bash
docker compose up --build
```

> **Tip:** Never commit `.env` files, API keys, service credentials, or personal tokens.

---

## 📏 Coding & Header Standards

- **Copyright & License Headers:** New code/config files must include the project's standard MIT License header attributing the original author:
  ```text
  Copyright (c) 2026 Kishan Sah (https://www.linkedin.com/in/kishan-sah-b97a73315/)
  Licensed under the MIT License. See LICENSE in the project root for details.
  ```
- **Security First:**
  - Frontend: Always pass dynamic user/API text through `sanitizeHTML()` or `safeSetText()` in `services/frontend-ui/js/security.js`. Keep `Content-Security-Policy` headers tight.
  - Python: Validate all request/response payloads with Pydantic v2 models in `schemas.py`.
  - Java: Validate inputs via `FeedbackValidator` and keep DTO constraints strict.
- **Accessibility:** Keep UI changes keyboard-accessible with clear `aria-label` attributes and readable contrast (WCAG 2.1 AA).
- **Simplicity:** Prefer clean, dependency-light code over unnecessary libraries.

---

## 🏷️ Commit Message Format

We follow [Conventional Commits](https://www.conventionalcommits.org/) so the changelog stays readable:

| Prefix | When to Use | Example |
| :--- | :--- | :--- |
| `feat:` | New feature | `feat(map): add cluster popup urgency badge` |
| `fix:` | Bug fix | `fix(ingestion): reject empty raw_text payloads` |
| `docs:` | Documentation only | `docs: clarify Docker environment variables` |
| `security:` | Security hardening or fix | `security(ui): tighten CSP img-src directive` |
| `refactor:` | Code cleanup (no behavior change) | `refactor(ai): simplify hotspot grouping logic` |
| `test:` | Adding or updating tests | `test(ui): add sanitizeURL edge case tests` |
| `chore:` | Build, CI, or config maintenance | `chore: update issue templates` |

---

## ⚖️ Contributor Rights & Licensing

By submitting a Pull Request or any other contribution to **NagarikBRICS**, you agree to the following terms:

1. **MIT License Grant:** Your contribution is submitted and licensed under the same [MIT License](LICENSE) that governs this project.
2. **Original Project Copyright:** Original project authorship, branding, and copyright remain with **Kishan Sah** ([LinkedIn](https://www.linkedin.com/in/kishan-sah-b97a73315/)). All copies or substantial portions of the software must retain the original copyright and license notices.
3. **Contributor Attribution:** You retain moral credit for your contributions. Merged contributors may be listed in [CONTRIBUTORS.md](CONTRIBUTORS.md) and Git commit history.
4. **Right to Contribute (DCO):** You confirm that you have the legal right to submit the code (it is your own original work or properly licensed open-source work with attribution) and that it does not infringe any third-party copyright, trademark, or confidentiality obligation.
5. **No Implied Misuse or Endorsement:** Contributors and downstream users may not falsely claim authorship of the original NagarikBRICS project, remove existing copyright headers, or imply endorsement by the project maintainer without explicit written permission.

---

## 💬 Questions & Support

- **General Questions / Ideas:** Open a [GitHub Issue](https://github.com/Kishan-shah12/nagarik-brics/issues) using the appropriate template.
- **Maintainer:** **Kishan Sah** — [LinkedIn](https://www.linkedin.com/in/kishan-sah-b97a73315/) · [GitHub](https://github.com/Kishan-shah12)

---

<p align="center">
  <em>Copyright (c) 2026 <a href="https://www.linkedin.com/in/kishan-sah-b97a73315/">Kishan Sah</a> · Released under the <a href="LICENSE">MIT License</a></em>
</p>
