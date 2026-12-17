# Best Solutions: 10-day fast-track plan (with Claude)

Goal in 10 days: a **working first version (MVP)** of the
**Customer app** (Android) + **Partner app** (Android) + **Admin dashboard** (web),
uploaded to Google Play **closed testing**.

Each day is a full working day (8–10 hours) with Claude: Claude builds, you test on your phone the same day.
UI to copy from: `C:\Users\safva\Downloads\Best Solutions App UI`
Full feature plan (for after day 10): `BUILD-PLAN.md`

---

## Must be ready BEFORE day 1 (or the 10 days will slip)

- [ ] Node.js (LTS), pnpm, Git, VS Code installed
- [ ] Android phone with USB debugging on (a second phone is a big help: one customer, one partner)
- [ ] Accounts: GitHub, Supabase, Expo, Firebase, Google Cloud (Maps key, billing on), Vercel
- [ ] Google Play Console ($25) **created and identity verified**
- [ ] Final list of services with prices (or "use the prototype's catalog")
- [ ] Logo / app icon, app names, package IDs (`com.bestsolution.customer`, `com.bestsolution.partner`)
- [ ] WhatsApp Business number and business UPI ID
- [ ] A web address for the privacy policy (your Vercel admin site is enough)

Keys go in `.env` files: put them in yourself, never paste them in the chat.

---

## What the MVP includes (and what waits)

**In the 10 days: the full booking flow**
Customer books → matching online partners get an alert → first to accept gets the job (5-minute timer) →
On my way / Arrived → start OTP → work → end OTP → paid (cash / UPI) → customer review.
Plus: admin manages bookings, number checks, partner approvals, services & prices, partner ₹50 fees.

**After day 10** (from `BUILD-PLAN.md`): in-app chat, background live tracking on the map, offers & coupons,
reports, admin live map, training, ID card, ratings page, Hindi / Gujarati text (app is built ready for them),
automatic WhatsApp verification, Razorpay, DigiLocker KYC.

---

## Day 1: Project setup + database
- Create the repo: `apps/customer`, `apps/partner` (Expo), `apps/admin` (Next.js), `packages/shared`
- Move types and rules from the prototype into `packages/shared`; theme colors from the prototype
- Supabase (Mumbai): all tables (customers, partners, services, addresses, bookings, booking events, reviews, complaints, fee bills, push tokens)
- Security rules (each person sees only their own data), admin role
- Sign-in: Google + email
- **You test:** first Android development build opens on your phone

## Day 2: Backend logic
- Create booking (server makes start / end OTPs), find matching online partners for the service and day
- Accept: first partner wins (safe if two tap together), decline
- 5-minute timer: unaccepted requests become "Needs assignment" (scheduled job)
- Start / finish with OTP check on the server, mark paid
- Push notification sending (Firebase), photo / document storage, load real services and prices
- **You test:** Claude shows each step working with test data

## Day 3: Admin dashboard (part 1)
- Staff login, sidebar layout copied from the prototype
- Bookings list + booking detail with timeline, reassign to a partner, cancel
- WhatsApp number checks (Verify / Reject)
- Partner applications: view documents and selfie, Approve / Reject
- **You test:** in the browser on your computer

## Day 4: Admin dashboard (part 2) + go live
- Overview (today's numbers), customers, professionals
- Services & prices (edit price, turn a service on / off), visit fees
- Payments + partner ₹50 fee bills, mark fee as paid
- Send a notification to customers / partners
- Deploy to Vercel, privacy policy + terms + delete-account pages on the same site
- **You test:** open the admin site from its live link

## Day 5: Customer app (part 1)
- Welcome screens, sign-in / sign-up (Google, email), name + mobile number
- Home, categories, search, service details
- Address: pick on map + save addresses
- **You test:** browse and save an address on your phone

## Day 6: Customer app (part 2)
- Checkout: date / slot or "Come now", problem photos + note, price with visit fee
- First booking: WhatsApp number verification
- My bookings + booking detail with live status (updates by itself)
- Start / end OTP shown, partner's name and call button, pay by UPI link / QR
- Review after the job, complaint form, profile, delete account
- **You test:** make a real booking and see it appear in the admin dashboard

## Day 7: Partner app (part 1)
- Sign-in, profile setup: personal details, services, bank / UPI
- Document upload + live selfie, submit for approval, "waiting for approval" screen
- Home: online / offline switch, working days and hours
- **You test:** sign up as a partner, approve yourself in admin

## Day 8: Partner app (part 2)
- New job alert with loud sound (even when the app is closed), 5-minute countdown, accept / decline
- Job detail: call customer, On my way, I've arrived
- Enter start OTP, enter end OTP, mark paid (cash / UPI), show partner's UPI QR
- Earnings and ₹50 fee bill with UPI payment link
- **You test:** customer phone books → partner phone gets the alert → full job to the end

## Day 9: Full testing + fixes
- Run 5–10 complete bookings with 2 phones + admin; fix every bug found
- Edge cases: nobody accepts, partner declines, wrong OTP, no internet, app closed
- Sentry crash reports, speed check on a cheap Android phone
- **You test:** give the apps to 1–2 friends and 1 real partner

## Day 10: Play Store
- App icons, splash screens, production builds for both apps (EAS)
- Play Console: store listing, screenshots, data safety form, content rating, permission reasons
- Upload both apps to **closed testing**, add testers
- **You do:** invite testers, start the pilot

---

## After day 10: going public (time you can't skip)

| Step | Time |
|---|---|
| Google review of the first upload | 1–7 days |
| Personal Play account: closed test with **12 testers for 14 days** | 14+ days |
| Organization Play account (needs D-U-N-S number) | No 14-day test |
| Fix what pilot users find, then public release (partner app first) | 3–5 days |

So: **apps working in 10 days**, **public on the Play Store in about 3–4 weeks.**

---

## Each day with Claude
1. Open the project folder in Claude Code and say: **"Do day N of PLAN-10-DAYS.md."**
2. Test what Claude built; send screenshots of anything wrong.
3. When it works: "commit day N". Tick the day off here.
4. If a day runs late, finish it before starting the next one.
