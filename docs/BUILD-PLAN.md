# Best Solutions: build plan (made with Claude)

Apps: **Customer app** (Android), **Partner app** (Android), **Admin dashboard** (web).
UI prototype to copy from: `C:\Users\safva\Downloads\Best Solutions App UI`

---

## 1. Final stack

| Part | Tools |
|---|---|
| Customer + Partner apps | Expo (React Native) + TypeScript, Expo Router, NativeWind, TanStack Query, Zustand, react-hook-form + zod, i18next |
| Admin dashboard | Next.js + shadcn/ui + TanStack Table |
| Backend | Supabase (Postgres, Auth, Storage, Realtime, Edge Functions, pg_cron), Mumbai region |
| Push notifications | expo-notifications + Firebase Cloud Messaging |
| Maps / location | react-native-maps (Google Maps), expo-location + expo-task-manager |
| Photos | expo-camera, expo-image-picker, expo-image-manipulator |
| Number verification | WhatsApp (manual check in admin first, Cloud API webhook later) |
| Payments | UPI payment link (`upi://pay?...`) + QR code |
| Crash reports | Sentry |
| Builds | EAS Build, EAS Submit, EAS Update |
| Admin hosting | Vercel Hobby while building → Vercel Pro (~$20/mo) or Cloudflare Pages (free, commercial OK) at launch |

Project layout (one repo, pnpm workspaces):

```
apps/customer    Expo app
apps/partner     Expo app
apps/admin       Next.js
packages/shared  types, catalog, booking rules, translations, zod schemas
packages/db      Supabase migrations + generated types
```

---

## 2. Day-by-day plan

One "day" = one working session (about 4–6 hours) with Claude, including you testing on your phone.

### Phase 0: Setup (days 1–3)
| Day | Work |
|---|---|
| 1 | You: install tools, create accounts (see section 3). Claude: create repo, the two Expo apps, Next.js admin, shared package |
| 2 | Move prototype types and rules into `packages/shared`; theme colors and fonts from the prototype; i18n (en / hi / gu) |
| 3 | Connect Supabase, set up `.env` files, first Android development build installed on your phone |

### Phase 1: Backend (days 4–10)
| Day | Work |
|---|---|
| 4 | Database tables: customers, partners, categories, services, addresses, bookings, booking events, reviews, complaints, chats, coupons, fee bills |
| 5 | Security rules (RLS): each customer / partner sees only their own data; staff roles for admin |
| 6 | Sign-in: Google + email, customer and partner profiles, admin roles |
| 7 | Booking creation (server makes the start / end OTPs), matching partners by service, work day and online status |
| 8 | Accept (first partner wins, safe against two taps at once), decline, 5-minute expiry job, start / finish with OTP check |
| 9 | File storage (problem photos, KYC documents, selfies), push tokens, function that sends notifications |
| 10 | Real services and prices loaded, test every function end to end |

### Phase 2: Admin dashboard (days 11–17)
| Day | Work |
|---|---|
| 11 | Next.js setup, staff login, sidebar layout (from prototype) |
| 12 | Overview, bookings list, booking drawer with timeline and reassign |
| 13 | WhatsApp number checks (verify / reject), customers |
| 14 | Partner applications (view documents, approve / reject), professionals |
| 15 | Payments, partner ₹50 fee bills, mark as paid |
| 16 | Services & pricing, offers & coupons, send notifications, settings |
| 17 | Reviews & complaints, reports, live map; deploy to Vercel |

### Phase 3: Customer app (days 18–27)
| Day | Work |
|---|---|
| 18 | Onboarding, language choice, sign-in / sign-up |
| 19 | Home, categories, search |
| 20 | Service details, address picker with map |
| 21 | Checkout: date / slot, "Come now", problem photos and note, coupon, visit fee |
| 22 | WhatsApp number verification flow |
| 23 | Bookings list and booking detail with live status |
| 24 | Tracking: partner on the map, start / end OTP shown |
| 25 | Chat with partner, pay by UPI link / QR |
| 26 | Reviews, complaints, help |
| 27 | Profile, saved addresses, delete account (Play Store requires it), push notifications |

### Phase 4: Partner app (days 28–37)
| Day | Work |
|---|---|
| 28 | Sign-in, profile setup (personal details, services) |
| 29 | Documents upload, live selfie, bank / UPI details, submit for approval |
| 30 | Home, online / offline switch, availability (days, hours, days off) |
| 31 | Job alerts with loud sound, request list with 5-minute countdown, accept / decline |
| 32 | Job detail, call new customer to confirm, "On my way" with live location |
| 33 | "I've arrived", start / finish with OTP, mark paid (cash / UPI), show partner's UPI QR |
| 34 | Earnings, ₹50 fee bill with UPI payment link |
| 35 | Training, ID card, ratings |
| 36 | Help, chat with customer, profile |
| 37 | Notification polish (sounds, Android channels, battery-saver guidance) |

### Phase 5: Testing and polish (days 38–44)
| Day | Work |
|---|---|
| 38–39 | Full bookings from start to finish on 2 phones (customer + partner) + admin; fix bugs |
| 40 | Sentry, speed, slow network / no network handling |
| 41 | Hindi and Gujarati text checked by a native speaker |
| 42 | Privacy policy, terms, permission explanations, account deletion web page |
| 43–44 | Pilot with family / friends and 2–3 real partners in Anand; fix what they find |

### Phase 6: Play Store launch (days 45–50 + waiting)
| Day | Work |
|---|---|
| 45 | Production builds, app icons, splash screens |
| 46 | Store listings (both apps), screenshots, data safety form, content rating |
| 47 | Upload to closed testing track |
| — | **Waiting:** Google review (a few days). Personal developer account: 12 testers for 14 days first. Organization account: no 14-day test |
| 48–50 | Fixes from testers, admin moved to paid hosting, public release: partner app first, then customer app |

### Total time
- **About 50 working days of building.**
- Working every day: **about 2–2.5 months** including Play Store waiting.
- Working part time (3–4 days a week): **about 3–4 months.**
- What slows it down most: waiting for accounts / approvals, your testing time, and changes of mind. Claude writes the code fast; testing on real phones is the real limit.

---

## 3. What we need from you

### Before day 1: computer setup
- Node.js (LTS), pnpm, Git, VS Code
- An Android phone with USB debugging on (or Android Studio emulator)
- Expo Go is not enough for this app; Claude will make a development build for your phone

### Accounts (you create them yourself, Claude can't)
| Account | Cost | Needed by |
|---|---|---|
| GitHub | Free | Day 1 |
| Supabase | Free to start, $25/mo later | Day 3 |
| Expo (EAS) | Free | Day 3 |
| Google Cloud (Maps API key, billing on) | Free credit, then pay per use | Day 20 |
| Firebase (push notifications) | Free | Day 9 |
| Vercel or Cloudflare | Free → Pro $20/mo at launch (Vercel) | Day 17 |
| Sentry | Free | Day 40 |
| Google Play Console | $25 once | **Start early** (ID verification takes days) |
| D-U-N-S number (for an organization Play account) | Free | **Start in week 1**, takes 1–3 weeks |
| WhatsApp Business number | Free | Day 22 |
| Business UPI ID (Paytm / PhonePe Business or bank current account) | Free | Day 25 |
| Domain name (e.g. bestsolution.in) | ~₹800/yr | Day 42 (privacy policy, admin URL) |

**Keys and passwords:** put them in the `.env` files yourself. Never paste passwords into the chat.

### Business information
- Legal business name, address, GST number (if any), support phone, support email
- WhatsApp Business number and business UPI ID
- Full list of services with prices, duration, photos (check `catalog.ts` in the prototype)
- Visit fee rules: ₹100 city / ₹150 far areas / +₹20 instant: **which pincodes or areas are "far"?**
- Service area (cities / pincodes you cover) and working hours
- Partner fee rules (₹50 per job, billed monthly?) and when it is due
- Cancellation and refund rules
- Which documents partners must upload (Aadhaar, PAN, police verification...)

### Brand
- Logo (high quality PNG / SVG), app icon, brand colors (or keep the prototype's)
- App names, e.g. "Best Solutions" and "Best Solutions Partner"
- Package IDs, e.g. `com.bestsolution.customer` and `com.bestsolution.partner` (can't change after launch)

### People
- 1 person to check Hindi and Gujarati text
- 2–3 real partners for the pilot, and 5–10 friends as test customers
- 12 testers for 14 days if you use a personal Play account
- Email addresses of admin staff

### Legal text
- Privacy policy and terms of service (Claude can draft them; have someone check them)

---

## 4. How to work with Claude each day

1. Open this folder in Claude Code and say: "Continue the build plan, day N."
2. Claude builds that day's work and tells you what to test.
3. Test on your phone / browser, tell Claude what is wrong (screenshots help).
4. When it works, ask Claude to commit it to Git.
5. Tick the day off in this file.
