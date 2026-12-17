# MoneyWise by Shyam — Competition Explanation Video Script (Max 3 Minutes)

**Project:** MoneyWise — Pocket Money & Savings Tracker  
**Tagline:** Track Smarter. Save Better. Achieve More.  
**Competition:** IAIB 2026

---

## Demonstration Sequence & Shot List

| Time | Segment | On-Screen Shot / Action |
| --- | --- | --- |
| 0:00 – 0:20 | Intro & Problem | Title / Overview dashboard at 1440px; show tagline and KPI cards |
| 0:20 – 0:50 | Target Users & Impact | Toggle Light/Dark theme; highlight student categories & local privacy |
| 0:50 – 1:10 | F1 & F2 Demo | Click **Quick Add**, test invalid amount rejection, save a new Pocket Money or Food & Snacks entry, refresh browser to prove `localStorage` persistence |
| 1:10 – 1:25 | F3 & F4 Demo | Go to **Transactions**, search/filter by category & date range, edit an entry, delete an entry with confirmation, show live KPI recalculation |
| 1:25 – 2:00 | F5, F6 & Bonus Demo | Open **Savings Goals** (daily saving alert, progress bar), **Analytics** (Donut/Bar/Line charts), **Budget Planner**, **Achievements**, and **Money Coach** |
| 2:00 – 2:40 | Tech Stack & Technical Challenge | Show `Settings` (JSON/CSV export, browser storage keys) and explain solving strict calendar date validation + inclusive goal day math |
| 2:40 – 3:00 | Future Scope & Closing | Show mobile view (`390px` DevTools toggle) and deliver closing statement |

---

## English Narration (Approx. 2 min 45 sec)

**[0:00 – 0:20] Introduction & Problem**  
"Hello judges, I am Shyam, and this is **MoneyWise — Pocket Money and Savings Tracker**, built for **IAIB 2026**. Every student receives pocket money or allowances, yet small daily expenses on snacks, travel, and stationery quickly add up—leaving us unsure where our money went or whether we can afford a study goal on time."

**[0:20 – 0:50] Who It Helps & Why It Matters**  
"MoneyWise is built specifically for school and college students. It requires zero signups, zero logins, and zero backend servers—everything runs privately inside the browser using `localStorage`, complete with both Light and Dark themes."

**[0:50 – 2:00] Live Feature Walkthrough (F1–F6 & Bonus Features)**  
"Let's walk through all six mandatory features. First, **F1 Add Transaction**: using Quick Add, I can record Money In or Money Out across student categories in INR. Invalid inputs like zero, negative amounts, or impossible dates are rejected with clear error messages.  
Second, **F2 Saved History**: transactions are sorted newest-first in `localStorage`—when I refresh the browser, every record stays intact.  
Third, **F3 Edit & Delete**: editing an amount or deleting a transaction with confirmation immediately recalculates my income, expenses, balance, charts, and alerts with zero manual refresh.  
Fourth, **F4 Search & Filter**: I can combine keyword search, type, category, and inclusive date ranges to pinpoint records instantly.  
Fifth, **F5 Dashboard & Savings Goals**: students can create, edit, and track savings goals with progress clamped cleanly between 0% and 100%.  
Sixth, **F6 Smart Alerts**: MoneyWise dynamically calculates daily savings requirements—for example, saving ₹55 a day over 20 inclusive days—highlights top category percentages, and warns when goals are overdue or completed.  
Beyond F1–F6, MoneyWise includes Recharts Analytics, a Monthly Budget Planner with 70% and 90% alerts, a No-Spend Streak counter, Savings Milestone badges, a 7-Day Weekly Report, and a deterministic, rule-based Money Coach grounded strictly in real saved records."

**[2:00 – 2:40] Technology & One Technical Problem Solved**  
"MoneyWise is built with React, TypeScript, Vite, Tailwind CSS, Recharts, Lucide icons, and `date-fns`. One key technical challenge we solved was strict calendar date validation and inclusive goal-day calculation: JavaScript's native `Date` silently rolls impossible dates like February 30 into March, so we implemented strict round-trip date parsing and inclusive calendar-day math so goals due today always enforce a minimum of 1 day."

**[2:40 – 3:00] Future Improvements & Closing**  
"In the future, we aim to add optional encrypted multi-device sync, recurring pocket money reminders, and student split-expense tracking. Thank you—**MoneyWise: Track smarter. Save better. Achieve more.**"

---

## Optional Hindi Narration (Approx. 2 min 45 sec)

**[0:00 – 0:20]**  
"Namaste judges, main Shyam hoon aur yeh hai mera IAIB 2026 project: **MoneyWise — Pocket Money and Savings Tracker**. School aur college students ko pocket money toh milti hai, par snacks, travel aur chhote-chhote kharchon ka hisaab na rakhne se month ke end mein samajh nahi aata paise kahan gaye aur savings goal kaise poora hoga."

**[0:20 – 0:50]**  
"MoneyWise specially students ke liye banaya gaya hai. Ismein koi login, signup ya paid server nahi hai—saara data browser ke `localStorage` mein safely store hota hai, aur ismein Light aur Dark dono themes hain."

**[0:50 – 2:00]**  
"Aaiye iske 6 mandatory features dekhte hain. **F1** mein hum Quick Add se Money In aur Money Out add karte hain—zero, negative ya impossible dates reject ho jaati hain. **F2** mein saari history `localStorage` mein save rehti hai, page refresh karne par bhi data nahi jaata. **F3** mein kisi bhi entry ko edit ya confirmation ke saath delete karte hi dashboard, balance aur charts turant update ho jaate hain. **F4** mein search, category, type aur date-range filters ek saath kaam karte hain. **F5** mein savings goals create, edit aur track hote hain. Aur **F6** Smart Alerts automatically batate hain ki goal poora karne ke liye roz kitne rupaye bachane honge, aur kis category mein sabse zyada kharch ho raha hai. Saath hi ismein Recharts Analytics, Monthly Budget warnings, No-Spend Streak, Savings Badges, Weekly Report aur ek rule-based Money Coach bhi hai."

**[2:00 – 2:40]**  
"Tech stack mein React, TypeScript, Vite, Tailwind CSS, Recharts aur `date-fns` use hua hai. Humne ek important bug solve kiya jahan invalid dates jaise 30 February silently next month mein shift ho jaati thi—ab strict calendar validation aur inclusive day calculation use hota hai."

**[2:40 – 3:00]**  
"Future mein hum optional encrypted backup sync aur recurring allowance reminders add karna chahenge. Dhanyavaad — **MoneyWise: Track smarter. Save better. Achieve more.**"
