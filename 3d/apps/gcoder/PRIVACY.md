# Privacy Policy

**Last Updated:** December 20, 2025

## Overview

GCODER is a browser-based tool that helps you generate 3D printing specifications from G-code files. This Privacy Policy explains how the application handles your data.

**TL;DR:** We do not collect, store, or transmit any of your data. All processing happens locally in your browser.

---

## Data Collection

**GCODER does not collect or transmit personal data.** We do not:

- ❌ Collect your IP address
- ❌ Track your usage or sessions
- ❌ Store G-code files you upload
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
  - Reads G-code or 3MF metadata contents (stored in browser memory)
  - Extracts specification comments using pattern matching (regex)
  - Calculates print time and filament weight
  - Formats the data into Markdown tables
- **No data is sent to any server during this process**

### 3. Output & Copy/Download
- The formatted specifications are displayed in your browser
- When you copy to clipboard, your browser's clipboard API handles it locally
- When you download a file, it's generated and saved by your browser locally
- **No data is transmitted over the internet**

---

## What Is NOT Stored

- Your G-code files
- Generated specifications
- Browser history (beyond your normal browser cache)
- Complete `.gcode` or `.3mf` file contents
- Any metadata about your usage

Derived specifications and the selected filename are stored in your browser's `localStorage` so the most recent result can be restored after a refresh. This data stays on your device and can be removed by clearing site data. Opening GCODER with `?clear=1` also clears the saved GCODER session.

---

## Technical Implementation

GCODER is a **100% client-side application:**

- **No backend server** – Everything runs in your browser
- **No external API calls** – The app does not communicate with any remote servers
- **No build framework** – Plain HTML, CSS, and JavaScript; JSZip is loaded to read 3MF archives
- **Open source architecture** – The code is available on GitHub for audit

### Hosted On

GCODER is hosted on **GitHub Pages**, which means:
- GitHub can see that you visited the app (standard web server logs)
- GitHub does not have access to your G-code files or the data you process
- GitHub's privacy policy applies to their hosting service: https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement

---

## Browser-Level Privacy

Your browser may cache:
- The GCODER HTML, CSS, and JavaScript files
- Your browser history
- Any files you download (to your Downloads folder)

These are normal browser functions and fall under your browser's privacy controls, not GCODER's.

---

## Clipboard & Downloads

- **Copy to Clipboard:** Uses browser's native clipboard API. Your copied content stays on your device.
- **File Download:** Your browser downloads a `.md` file to your local device. GCODER does not receive notification of this action.

---

## Security Practices

### What We Do
- ✅ Serve the app over HTTPS (enforced by GitHub Pages)
- ✅ Use no external scripts or libraries (reducing attack surface)
- ✅ Process all data locally (eliminating transmission risks)
- ✅ Validate file types (only accept `.gcode` and `.3mf` files)

### What Attackers Cannot Do
- ❌ Intercept your G-code files (they never leave your device)
- ❌ Extract your data from GCODER (no data is stored remotely)
- ❌ Track your usage (no tracking code)
- ❌ Compromise your data through GCODER (no server to hack)

---

## Your Rights

### Access & Deletion
Since we do not collect or store any data about you or your G-code files, there is nothing for us to access, correct, or delete.

### Data Portability
Your G-code files and generated specifications remain entirely in your control. You can:
- Download specifications as Markdown files
- Copy output to any other application
- Delete your browser cache to remove any cached files

### Right to Know
You have the right to know what happens to your data. This document provides complete transparency.

---

## Third Parties

GCODER does not share uploaded file contents or generated guides with third parties for processing. The exceptions are:

- **GitHub Pages** (hosting provider) may see that you accessed the app, but cannot see your G-code or processed data
- **cdnjs** serves the JSZip library used to read 3MF archives; it receives a normal asset request but no uploaded file contents or generated print settings

---

## Changes to This Policy

If we make changes to this Privacy Policy, we will update the "Last Updated" date at the top of this document. Since GCODER does not collect data, major changes are unlikely, but we may clarify or expand this policy.

---

## Contact

Questions about this Privacy Policy? Open an issue on the GitHub repository:
https://github.com/dreisdesign/MindCubby-3D/issues

---

## Legal Compliance

This Privacy Policy is provided in good faith to ensure transparency. GCODER complies with:

- **GDPR** – No personal data is processed
- **CCPA** – No personal data is collected or sold
- **HIPAA, COPPA, etc.** – Not applicable (no personal data collection)

---

## Summary

**Your G-code files and data belong to you and stay with you.** GCODER is a tool that runs entirely on your device. We do not see, store, or use your data in any way. Your privacy is not compromised by using GCODER.

---

*GCODER – Privacy-First 3D Printing Specification Generator*
