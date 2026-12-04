# Privacy Policy

**Last Updated:** December 4, 2026

## Overview

Grabber is a browser-based tool that inspects structured 3MF print setups and reads G-code as a compatibility format. This Privacy Policy explains how the application handles your data.

**TL;DR:** Uploaded contents are not collected, remotely stored, or transmitted. Processing happens locally, with only derived session data saved in your browser for restore.

---

## Data Collection

**Grabber does not collect or transmit personal data.** We do not:

- ❌ Collect your IP address
- ❌ Track your usage or sessions
- ❌ Store complete G-code or 3MF files on a server
- ❌ Store generated specifications on a server
- ❌ Use cookies or tracking pixels
- ❌ Share data with third parties
- ❌ Use analytics or telemetry
- ❌ Build user profiles
- ❌ Sell or monetize your data

---

## How Your Data Is Processed

### 1. File Upload
- You select a `.gcode` or `.3mf` file from your computer using your browser's file picker
- The file is read into your browser's memory only
- The file never leaves your device

### 2. Parsing & Analysis
- Your browser runs JavaScript code that:
  - Reads G-code comments or 3MF metadata stored in browser memory
  - Extracts effective settings and structured object/range relationships
  - Calculates print time and filament weight
  - Prepares the selected JSON, CSV, Markdown, or ZIP outputs
- **No uploaded data or generated settings are sent to a server during this process**

### 3. Output & Download
- The parsed hierarchy is displayed in your browser
- When you download a file, the selected output is generated and saved by your browser locally
- **No uploaded contents or generated settings are transmitted over the internet**

---

## What Is NOT Stored

- Complete uploaded G-code or 3MF files
- The original `File` object after the page is closed or refreshed
- Browser history (beyond your normal browser cache)
- Any metadata about your usage

Derived specifications and the selected filename are stored in your browser's `localStorage` so the most recent result can be restored after a refresh. This data stays on your device and can be removed by clearing site data. Opening Grabber with `?clear=1` also clears the saved session.

---

## Technical Implementation

Grabber is a **100% client-side application:**

- **No backend server** – Everything runs in your browser
- **No data API calls** – Uploaded contents and generated settings are not sent to remote services
- **No build framework** – Plain HTML, CSS, and JavaScript; JSZip reads 3MF archives and creates ZIP exports
- **Open source architecture** – The code is available on GitHub for audit

### Hosted On

Grabber is hosted on **GitHub Pages**, which means:
- GitHub can see that you visited the app (standard web server logs)
- GitHub does not have access to your G-code files or the data you process
- GitHub's privacy policy applies to their hosting service: https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement

---

## Browser-Level Privacy

Your browser may cache:
- The Grabber HTML, CSS, and JavaScript files
- Your browser history
- Any files you download (to your Downloads folder)

These are normal browser functions and fall under your browser's privacy controls, not Grabber's.

---

## Downloads

- **JSON and CSV:** Contain the parsed settings hierarchy for machine or spreadsheet use.
- **Markdown:** Available for 3MF sources and contains a human-readable setup guide.
- **ZIP:** Contains the selected exports plus the exact original upload and is generated locally.
- Your browser saves the generated file to your local device. Grabber does not receive notification of this action.

---

## Security Practices

### What We Do
- ✅ Serve the app over HTTPS (enforced by GitHub Pages)
- ✅ Use a single external library, JSZip, loaded from cdnjs for archive handling
- ✅ Process all data locally (eliminating transmission risks)
- ✅ Validate file types (only accept `.gcode` and `.3mf` files)

### What Attackers Cannot Do
- ❌ Intercept your G-code files (they never leave your device)
- ❌ Extract your data from Grabber (no data is stored remotely)
- ❌ Track your usage (no tracking code)
- ❌ Compromise your data through Grabber (no server to hack)

---

## Your Rights

### Access & Deletion
Since uploaded file contents are not collected or stored remotely, there is nothing for us to access, correct, or delete. Local session data can be removed through browser site-data controls or by opening Grabber with `?clear=1`.

### Data Portability
Your uploaded files and generated exports remain entirely in your control. You can:
- Download JSON, CSV, and 3MF Markdown or ZIP packages
- Move the exported files to any other application
- Clear site data to remove the locally restored Grabber session

### Right to Know
You have the right to know what happens to your data. This document provides complete transparency.

---

## Third Parties

Grabber does not share uploaded file contents or generated guides with third parties for processing. The exceptions are:

- **GitHub Pages** (hosting provider) may see that you accessed the app, but cannot see your G-code or processed data
- **cdnjs** serves the JSZip library used to read 3MF archives; it receives a normal asset request but no uploaded file contents or generated print settings

---

## Changes to This Policy

If we make changes to this Privacy Policy, we will update the "Last Updated" date at the top of this document. Since Grabber does not collect data, major changes are unlikely, but we may clarify or expand this policy.

---

## Contact

Questions about this Privacy Policy? Open an issue on the GitHub repository:
https://github.com/dreisdesign/mindcubby/issues

---

## Legal Compliance

This Privacy Policy is provided in good faith to ensure transparency. Grabber complies with:

- **GDPR** – No personal data is processed
- **CCPA** – No personal data is collected or sold
- **HIPAA, COPPA, etc.** – Not applicable (no personal data collection)

---

## Summary

**Your uploaded files and generated data belong to you and stay with you.** Grabber processes files on your device. We do not receive or remotely store the uploaded contents or generated settings.

---

*Grabber – Privacy-First 3MF Print Setup Inspector*
