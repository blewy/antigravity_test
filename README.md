# Mutual NDA Creator (`antigravity_test`)

A lightweight web application prototype (SCRUM-2) for creating, previewing, and downloading a **Common Paper Mutual Non-Disclosure Agreement (Version 1.0)**.

## Features

- **Interactive Cover Page Form**: Enter Purpose, Effective Date, MNDA Term, Term of Confidentiality, Governing Law, Jurisdiction, MNDA Modifications, and Party 1 / Party 2 signatory details.
- **Live Document Preview**: Real-time rendering of both the Cover Page and the Common Paper Standard Terms with dynamic field substitution.
- **Local Export**:
  - Download completed agreement as **Markdown (`.md`)**
  - Download standalone **HTML (`.html`)**
  - **Print / Save as PDF** using print-optimized styling

## Running Locally

Requires Node.js (v18+; zero external dependencies).

```bash
npm start
# Open http://127.0.0.1:3000
```

## Running Tests

```bash
npm test
```
