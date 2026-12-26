# 🛡️ Security Policy

<p align="center">
  <strong>Keeping NagarikBRICS and citizen feedback data safe is our top priority.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Security-Defense%20in%20Depth-DC2626?style=flat-square" alt="Defense in Depth">
  <img src="https://img.shields.io/badge/Containers-Non--Root-10B981?style=flat-square" alt="Non-Root Containers">
  <img src="https://img.shields.io/badge/XSS%20Protection-CSP%20%2B%20Entity%20Mapping-2563EB?style=flat-square" alt="XSS Protection">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="MIT License"></a>
</p>

---

## 📌 Quick Navigation

- [Supported Versions](#-supported-versions)
- [How to Report a Vulnerability](#-how-to-report-a-vulnerability)
- [Response Timeline](#-response-timeline)
- [What to Include in Your Report](#-what-to-include-in-your-report)
- [Built-In Security Protections](#-built-in-security-protections)
- [Out of Scope](#-out-of-scope)
- [Responsible Disclosure & Safe Harbor](#-responsible-disclosure--safe-harbor)

---

## 📦 Supported Versions

Security updates are applied to the latest active branch:

| Version / Branch | Supported | Notes |
| :--- | :---: | :--- |
| `main` (latest) | ✅ Yes | Receives active security patches |
| Older commits / forks | ❌ No | Please update to the latest `main` |

---

## 🚨 How to Report a Vulnerability

> **Please do NOT report security vulnerabilities in public GitHub Issues, Discussions, or Pull Requests.**

If you discover a security bug, please report it **privately**:

1. **Preferred — GitHub Private Vulnerability Reporting:**
   Go to the repository's **Security** tab → **Advisories** → **Report a vulnerability**:
   https://github.com/Kishan-shah12/nagarik-brics/security/advisories/new
2. **Direct Contact (Maintainer):**
   Reach out directly to **Kishan Sah** via [LinkedIn](https://www.linkedin.com/in/kishan-sah-b97a73315/) with the subject line: `[SECURITY] NagarikBRICS Vulnerability Report` (share high-level details first, then exchange sensitive reproduction steps privately).

---

## ⏱️ Response Timeline

| Step | Target Time | What Happens |
| :--- | :---: | :--- |
| **Acknowledgement** | Within **48 hours** | We confirm receipt of your report. |
| **Triage & Severity** | Within **5 business days** | We reproduce the issue and assess impact. |
| **Fix & Verification** | **7–30 days** (by severity) | Critical issues are prioritized first. |
| **Disclosure & Credit** | After fix is released | With your permission, we credit you for responsible disclosure. |

---

## 📝 What to Include in Your Report

To help us fix the issue quickly, please include:

- **Affected component** (`frontend-ui`, `java-ingestion`, `python-ai-core`, `api/index.py`, Docker/Nginx config)
- **Vulnerability type** (e.g., XSS, injection, SSRF, auth bypass, secret leak, misconfiguration)
- **Step-by-step reproduction** (sample payload, request, or screenshot)
- **Potential impact** (what an attacker could read, modify, or disrupt)
- **Suggested fix** *(optional, but always appreciated!)*

---

## 🔒 Built-In Security Protections

NagarikBRICS applies defense-in-depth practices across every layer:

| Layer | Security Control |
| :--- | :--- |
| **Frontend UI** | Strict `Content-Security-Policy` (CSP), `X-Content-Type-Options: nosniff`, `sanitizeHTML()` / `sanitizeURL()` entity escaping, and `Object.freeze()` configuration defense |
| **Java Ingestion Gateway** | Strict DTO schema validation (`FeedbackValidator`), UUID v4 tracing, explicit exception handling |
| **Python AI Core** | Pydantic v2 strict type/length/regex validation on every API request & response, rate limiting middleware |
| **Containers & Nginx** | Non-root container execution, security response headers (`X-Frame-Options: DENY`, `Referrer-Policy`), request rate limiting |
| **Secrets Management** | API keys and database credentials loaded strictly from environment variables — never hardcoded |

---

## 🚫 Out of Scope

The following are generally **not** considered valid security vulnerabilities for this repository:

- Theoretical issues without a working proof-of-concept or clear security impact
- Findings from automated scanners with no verified exploitability
- Denial-of-service (DoS) / stress-testing against free-tier hosted demos
- Missing features unrelated to security (please use the Feature Request template)
- Issues caused by third-party services outside our control (e.g., upstream CDN, OpenStreetMap tiles, hosting providers)

---

## 🤝 Responsible Disclosure & Safe Harbor

If you act in good faith by following this policy:

- Only test against **your own local instance** whenever possible.
- Never access, modify, or delete data that does not belong to you.
- Give us reasonable time to investigate and patch before public disclosure.
- We will **not** pursue legal action against researchers who report vulnerabilities responsibly under these guidelines.

---

<p align="center">
  <em>Copyright (c) 2026 <a href="https://www.linkedin.com/in/kishan-sah-b97a73315/">Kishan Sah</a> · Released under the <a href="LICENSE">MIT License</a></em>
</p>
