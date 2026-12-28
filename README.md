# EduPulse — Teacher Progress Dashboard

A responsive, evidence-based classroom analytics prototype built for Gen AI and Quantum AI Club recruitment, problem 027. Teachers can spot learning gaps, compare assessment outcomes, and inspect the exact worksheet records behind a class-level insight.

## Quick start
Requires Node.js 20 or newer (22 LTS recommended) and npm.

```bash
npm install
npm run dev
```

Open the local address printed by Vite (usually http://localhost:5173).

```bash
npm test
npm run build
npm run preview
```

## Demo walkthrough (60–90 seconds)

1. Open the Overview in the default Class 8-A, all weeks and all topics.
2. Observe the student count, average, worksheet completion and learners needing support.
3. The weakest topic (Fractions in the default dataset) is automatically identified, with a revision recommendation when its average is below 60%.
4. Click **Inspect source data**. The evidence dialog displays each worksheet's name/topic, student, class, week, score and missing/submitted status, plus the calculation and graded-record count.
5. Change class, period or topic. All class-level analytics and evidence are recalculated using the same filtered records.
6. Open Students to search or filter by support status, or inspect an individual student's records. Open Topics to inspect any topic.
7. Export the filtered records, or download the source records associated with an insight.

## Data and calculation design

- Data is synthetic: 24 fictional students, two classes (8-A and 8-B), four weeks, five mathematics topics, 480 expected worksheets.
- Source: `src/data/learning-records.json` (individual worksheet records, not hard-coded chart values).
- Each record includes a unique ID, student ID/name, class, week, topic, worksheet title, score, maximum score and submission status.
- Averages are the arithmetic mean of submitted worksheet percentages, where each percentage = 100 × score / maximum score. A missing worksheet is not a zero; a submitted score of zero is included.
- Completion = submitted worksheets / expected worksheets × 100.
- A student needs support if their average in the selected view is below 60%; no graded submissions = Not assessed. Excelling = 80% or higher; otherwise On track.
- Topics are sorted by calculated average. The weakest graded topic is highlighted. Below 60% triggers a revision suggestion. This threshold is a prototype design choice, not a universal educational standard.
- The source dialog uses the exact same filtered record list as the insight. Displayed percentages are rounded; the source calculation shows one decimal place.
- CSV export uses current class/week/topic filters; the source export is scoped to the inspected record group. Student search/status filters change the roster, not class-level metrics.

## Architecture

```
src/
  App.jsx                  Dashboard, charts, filters and source evidence modal
  index.css                Responsive interface styles + Tailwind directives
  analytics.js             Pure functions for filtering, aggregation and CSV
  data/learning-records.json
  main.jsx
tests/
  analytics.test.js        Node test runner; no additional dependencies
```

React + Vite, Tailwind CSS, Recharts and Lucide icons. Client-side processing works without an API key, account, database or network calls after the app assets load. The insight is transparent rule-based logic, not a generative AI model. This prototype is read-only and designed for fictional records, not production student information.

## Deploy on Vercel

1. Create a new GitHub repository (for example `edupulse-teacher-dashboard`).
2. Upload all project files from the extracted folder, including `src`, `tests`, `package.json`, `README.md`, and configuration files. Do not upload `node_modules` or `dist`.
3. Sign in at https://vercel.com/new using GitHub and import the repository.
4. Vercel should detect Vite. Root directory: the folder containing package.json. Install: npm install. Build: npm run build. Output: dist.
5. No environment variables are required. Click Deploy, open the generated URL, and verify the overview and source inspection.
6. Submit your own GitHub repository URL and actual working deployment URL to the club dashboard.

Alternatively, initialize a Git repository from this directory and push it using Git:

```bash
git init
git add .
git commit -m "Build EduPulse teacher progress dashboard"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/edupulse-teacher-dashboard.git
git push -u origin main
```

## Limitations and next steps

This is a recruitment prototype using static fictional data. A production version should support teacher accounts, authorized student-record storage, accessibility/usability validation, real assessment import, and configurable intervention thresholds. The rules-based recommendations are decision support, not definitive judgments about students.

## Verification

Seven automated unit tests pass. A production build was also exercised in headless Chromium at desktop and mobile viewport sizes: initial render, source-data counts, CSV download, class/week filtering, student search and drill-down, topic and chart drill-down, mobile navigation, and no horizontal page overflow or JavaScript runtime errors. Vite reports a non-blocking bundle-size warning due to charting dependencies.
Repository link
https://github.com/aahanasinha/EduPulse-Teacher-Progress-Dashboard.git
