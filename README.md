# MoneyWise — Pocket Money and Savings Tracker (`moneywise-iaib-2026`)

> **Tagline:** Track Smarter. Save Better. Achieve More.  
> **Author:** Shyam · **Competition:** IAIB 2026 · **Platform:** Google AI Studio

---

## 1. Project Title

**MoneyWise by Shyam** — Pocket Money and Savings Tracker (`moneywise-iaib-2026`).

## 2. Problem Statement

Students receive pocket money, allowances, and occasional gifts while making frequent small daily purchases on food, commuting, stationery, and entertainment. Without a fast, student-focused expense ledger, small outflows accumulate unnoticed, leaving students unable to see category spending shares or calculate how much to save each day to achieve a target by a chosen deadline.

## 3. Problem Being Solved

MoneyWise eliminates the guesswork in student personal finance by turning raw pocket money and expense entries into live balances, category percentages, budget threshold alerts, inclusive daily savings targets, and rule-based coaching—without requiring logins, cloud databases, or paid APIs.

## 4. Target Users

- School students managing weekly or monthly pocket money.
- College students balancing hostel/commute expenses, books, and personal savings goals.
- Competition evaluators reviewing a self-contained, local-first student fintech dashboard.

## 5. Project Solution

A responsive React + TypeScript fintech web application running 100% in the browser via `localStorage`. All calculations—summary totals, category shares, Recharts visualizations, clamped goal progress bars, smart alerts, monthly budget warnings, no-spend streaks, milestones, 7-day weekly reports, and rule-based Money Coach advice—recompute reactively whenever data changes.

## 6. Feature Descriptions

- **Overview Dashboard**: Displays Total Money Received, Total Money Spent, Current Balance, Transaction Count, Smart Alerts, Active Savings Goal Progress, Category Spending Breakdown, Recent Transactions, and 7-Day Weekly Report.
- **Transactions Ledger**: Full transaction history (newest first) with Quick Add / Edit modal, confirmation-protected delete, and combined search/type/category/date-range filters. Desktop renders a high-density table; mobile renders touch-friendly transaction cards.
- **Analytics**: Interactive Recharts Donut Chart (spending by category with amounts & percentages), Bar Chart (income vs expenses), and Line Chart (cumulative balance trend) filterable by `This Week` (today + 6 previous days), `This Month`, `Last 30 Days`, and `All Time`.
- **Savings Goals**: Create, edit, and delete multiple goals with target amount and deadline, showing clamped `0%–100%` progress, daily saving targets, completion celebration, and overdue status.
- **Budget Planner**: Monthly INR cap with consumption meter and explicit warnings at `70%`, `90%`, and `>=100%` (exceeded).
- **Achievements**: No-Spend Streak counter (consecutive calendar days without expenses, preserving streaks on income days) and animated Savings Milestone badges at `25%`, `50%`, `75%`, and `100%`.
- **Money Coach**: Deterministic, rule-based financial assistant analyzing the student's real saved records (never calling an external AI API or fabricating data), paired with an interactive expense-cut simulator and 7-day Weekly Report.
- **Settings & Data Portability**: Light / Dark / System theme, INR (`₹`) formatting, CSV export, full JSON backup export, schema-validated JSON import, Clear Demo Data, Reset Demo Data, Clear All Local Data, and About MoneyWise.

## 7. F1 to F6 Compliance Checklist

- [x] **F1 — Add an Entry**: Money In / Money Out form with Date, Type, Category, INR Amount, and optional Note; rejects blank fields, zero/negative/non-finite amounts, impossible dates (e.g., `2026-02-30`), and future dates; displays inline errors, success toasts, and Quick Add button.
- [x] **F2 — Saved History**: Persisted in `localStorage` (`moneywise_transactions_v1`, `moneywise_goals_v1`, `moneywise_settings_v1`) with unique IDs, duplicate prevention, safe JSON parsing, newest-first sorting, and reload/reopen persistence.
- [x] **F3 — Edit & Delete**: Edit any transaction and delete with confirmation dialog; immediately recalculates totals, charts, goals, alerts, budget, and coach suggestions without manual refresh.
- [x] **F4 — Search & Filter**: Combined search by note/category, filter by type, filter by category, inclusive start/end date filters, matching record count, and Clear All Filters.
- [x] **F5 — Goal & Dashboard**: Goal CRUD, clamped `0%–100%` progress, negative balance handling, zero-expense safety, and complete dashboard KPIs.
- [x] **F6 — Smart Alerts**: Inclusive calendar-day daily savings calculation (minimum 1 day when due today), goal achieved & overdue alerts, category spending percentages, weekly spending trend, inactivity reminder, and budget alerts.

## 8. Bonus Features

1. **Monthly Budget Planner** (70%, 90%, and >=100% warnings)
2. **No-Spend Streak Counter** (current streak & best historical streak)
3. **Savings Milestones** (25%, 50%, 75%, 100% animated badges)
4. **Rule-Based Money Coach** (real-data category comparison, 30-day cut simulator, goal pace & budget advice)
5. **7-Day Weekly Report** (today + 6 previous days)

## 9. Technology Stack

- **Language & UI**: TypeScript, React 19, Tailwind CSS v4
- **Build & Tooling**: Vite 8, `tsx`
- **Visualization & Utilities**: Recharts, Lucide React, `date-fns`
- **Storage**: Browser `localStorage` (no backend, no login, no external database)

## 10. AI Tools Used

- **Google AI Studio**

## 11. App Builders Used

- **Google AI Studio Build**

## 12. Libraries Used

- `react` & `react-dom`
- `recharts`
- `lucide-react`
- `date-fns`
- `tailwindcss` & `@tailwindcss/vite`
- `typescript`, `vite`, `@vitejs/plugin-react`, `tsx`

## 13. Other Tools Used

- Node.js built-in test runner (`node:test` + `node:assert/strict` executed via `tsx --test`)
- TypeScript compiler (`tsc --noEmit`)

## 14. Browser Storage Architecture

All application state is stored locally in the user's browser (`localStorage`), meaning data is specific to the current browser and device:

| Key | Contents |
| --- | --- |
| `moneywise_transactions_v1` | Validated, deduplicated array of `Transaction` records sorted newest-first |
| `moneywise_goals_v1` | Array of `SavingsGoal` records (`id`, `name`, `targetAmount`, `targetDate`, timestamps) |
| `moneywise_settings_v1` | `AppSettings` (`theme`, `monthlyBudget`, `isDemoData`, `initialized`) |

Invalid or malformed JSON in `localStorage` or during JSON backup import is safely rejected or recovered without destroying valid user records.

## 15. Installation Instructions

```bash
git clone <your-repo-url> moneywise-iaib-2026
cd moneywise-iaib-2026
npm install
```

## 16. Local Development Instructions

```bash
# Start local development server on http://localhost:3000
npm run dev

# Run TypeScript type check
npm run lint

# Run automated unit & integration tests
npm test

# Create production static build in dist/
npm run build
```

## 17. Testing Performed

- **TypeScript & Build**: `npm run lint` (`tsc --noEmit`) and `npm run build` (`vite build`) passed with 0 errors.
- **Automated Test Suite (`npm test` / `npx tsx --test src/tests/moneywise.test.ts`)**: Executed 12 test suites covering F1–F6, duplicate prevention, negative balance clamping, monthly budget thresholds, no-spend streaks, milestones, weekly reports, Money Coach insights, CSV/JSON export, and JSON import validation (12 passed, 0 failed).
- **Responsive Code Audit**: Verified Tailwind responsive grids and mobile card layouts for `360px`, `390px`, `768px`, `1024px`, and `1440px` viewports (`min-w-0`, `overflow-x-auto`, compact 48px mobile header/bottom nav). Note: Live headless browser rendering tests were not executed in the container because no browser binary is installed.

## 18. Screenshots

Screenshots are organized in [`docs/screenshots/`](docs/screenshots/README.md). Capture and commit the 6 listed PNG views after running `npm run dev` locally.

## 19. Limitations

- Because there is no backend server or user account system, `localStorage` data stays on the specific browser and device where it was entered. Clearing browser storage removes records unless backed up with **Export JSON**.
- Multi-currency conversion is intentionally excluded; all amounts use Indian Rupees (`INR / ₹`).

## 20. Future Improvements

- Optional encrypted peer-to-peer or file-sync backup between student devices.
- Recurring pocket money schedule reminders (weekly/monthly).
- Category-specific monthly sub-budgets and printable PDF monthly reports.
- Optional split-expense calculator for group study outings.

---

## Static Hosting Deployment (Netlify & EdgeOne Pages)

This repository includes `netlify.toml` and `public/_redirects` for zero-config static SPA deployment:

- **Netlify**: Connect the GitHub repo, leave build command `npm run build` and publish directory `dist` (configured automatically by `netlify.toml`).
- **EdgeOne Pages**: Import the GitHub repo, set framework preset to **Vite**, build command `npm run build`, output directory `dist` (`public/_redirects` handles SPA fallback). No environment variables or secrets are required.
