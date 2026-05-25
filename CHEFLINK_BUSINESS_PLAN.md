# ChefLink Business — Web Platform Plan
> B2B portal for restaurants, hotels & catering companies to hire home chefs

---

## 1. Scope & Purpose

The **ChefLink Business** web platform is the B2B arm of ChefLink. While the mobile app connects individual customers with home chefs, this portal targets **F&B businesses** who need:

| Business Need | Solution |
|---|---|
| Pop-up menus / guest chef nights | Hire a specialist for 1–7 days |
| Staff shortage / sick cover | On-demand replacement chefs |
| Specialty cuisine (Chettinad, Kerala) | Filter by cuisine & trial period |
| Corporate catering / hotel banquets | Large-scale event bookings |
| Trial before full-time hire | Paid trial engagement via platform |
| GST-compliant invoicing | Auto-generated invoices per booking |

**Audience:** Restaurant owners, F&B managers, Hotel banquet heads, Catering company ops, HR/Procurement teams.

---

## 2. Design System (from ui-ux-pro-max)

### Visual Identity
- **Style:** Trust & Authority + Marketplace/Directory hybrid
- **Heading Font:** Plus Jakarta Sans (600/700)
- **Body Font:** Plus Jakarta Sans (400/500)
- **Mood:** Professional, clean, approachable, B2B SaaS

### Color Tokens
| Token | Hex | Usage |
|---|---|---|
| `--navy` | `#0F172A` | Primary brand, nav background |
| `--navy-mid` | `#334155` | Secondary text, subheadings |
| `--cta-blue` | `#0369A1` | Primary CTA buttons, links |
| `--bg` | `#F8FAFC` | Page background |
| `--text` | `#020617` | Body text |
| `--saffron` | `#E8820C` | Accent (bridge from mobile app) |
| `--saffron-dark` | `#C26B07` | Saffron CTA (WCAG AA 4.7:1) |
| `--success` | `#16A34A` | Booking confirmed, paid |
| `--warning` | `#D97706` | Pending, awaiting |
| `--danger` | `#DC2626` | Cancelled, overdue |
| `--border` | `#E2E8F0` | Card borders, dividers |
| `--card` | `#FFFFFF` | Card surfaces |

### Anti-patterns to Avoid
- No playful/emoji-heavy design
- No AI purple/pink gradients
- No hidden trust credentials — badges must be visible
- No content hidden behind fixed navbars (add scroll margin)

---

## 3. Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | **Next.js 14** (App Router) | SSR for SEO on public pages, Server Actions for forms |
| Styling | **Tailwind CSS + shadcn/ui** | Rapid, consistent, accessible components |
| Charts | **Recharts** (or ApexCharts) | Dashboard analytics: bookings, spend, trends |
| Auth | **Supabase Auth** | Same backend as mobile app — shared user table |
| Database | **Supabase** (existing) | Reuses `profiles`, `chef_profiles`, `orders` tables |
| Payments | **Razorpay** | Same payment gateway as mobile app |
| Icons | **Lucide React** | Consistent SVG icons, no emojis |
| Email | **Resend** | Booking confirmations, invoice delivery |

---

## 4. Page Inventory (11 Pages + Layouts)

### Public Pages (no login required)

---

### PAGE 1: Landing Page `/`
**Goal:** Convert restaurant/hotel visitors → sign-up or browse chefs
**Pattern:** Enterprise Gateway + Marketplace Hero

#### Sections (in order):
1. **Navbar** — Logo | Browse Chefs | How It Works | Pricing | Sign In | `Get Started` (CTA blue)
2. **Hero** — H1: "Hire India's Best Home Chefs for Your Restaurant" | Sub: "On-demand. GST-invoiced. Vetted." | Search bar: [Cuisine ▾] [City ▾] [Date] `Search Chefs` | Trust pill row: "1,200+ Chefs · Chennai · Bangalore · Mumbai"
3. **Logo Strip** — "Trusted by" + 6–8 restaurant/hotel logos (real or placeholder)
4. **How It Works** — 3-step horizontal: `1. Post your requirement` → `2. Browse matched chefs` → `3. Book & pay securely`
5. **Category Cards** — Cuisine filters: South Indian / Biryani / Chettinad / Continental / Bakery / Multi-cuisine with icons, click → Browse filtered
6. **Featured Chefs** — 4-card horizontal scroll: Avatar, name, badge, rating, cuisine, ₹/day, `View Profile`
7. **Why ChefLink Business** — 4 stat cards: `1,200+ Vetted Chefs` | `48hr Average Hire Time` | `GST Invoices Auto-Generated` | `4.8 Average Rating`
8. **Testimonials** — 3 cards: Restaurant name + owner quote + star rating
9. **Pricing Teaser** — "Simple, transparent pricing" + 2 plan cards + `See Full Pricing`
10. **Final CTA Banner** — "Ready to find your next chef?" | `Create Free Business Account`
11. **Footer** — Links: About · Pricing · Blog · For Chefs (→ mobile app) · Privacy · Terms | Social icons

**UX Notes:**
- Search bar IS the primary CTA (Marketplace pattern)
- Logo strip immediately below hero for instant trust
- All CTAs above fold for desktop

---

### PAGE 2: Browse Chefs `/chefs`
**Goal:** Let businesses find and shortlist chefs

#### Layout: Sidebar filter + grid (desktop) / drawer filter (mobile)

**Filter Panel (left, sticky):**
- Cuisine type (checkbox: South Indian, Biryani, Chettinad, North Indian, Continental, Baked Goods, Vegan)
- City / Area
- Availability (date picker)
- Price range (₹/day slider: ₹500–₹5000)
- Badge level (Rising Star / Verified / Master)
- Min rating (star selector)
- Years of experience

**Results Area:**
- Sort bar: "Showing 48 chefs" | Sort: `Relevance ▾` | `Top Rated` | `Price: Low–High` | Grid/List toggle
- Chef cards (grid default, 3-col desktop / 2-col tablet / 1-col mobile):
  - Avatar + availability dot | Name | Badge | Star rating + review count
  - Cuisine tags (up to 3) | Location | ₹X,XXX/day
  - `View Profile` | `Shortlist` (heart icon)
- Pagination (or infinite scroll)

**Empty state:** "No chefs match — try wider filters" + clear filters button

**UX Notes:**
- Filter changes trigger instant re-query (no submit button)
- Shortlist button saves to `Saved Chefs` without requiring login (localStorage until auth)
- Mobile: filter behind drawer, triggered by `Filters (3)` pill

---

### PAGE 3: Chef Profile `/chefs/[id]`
**Goal:** Full due-diligence view → Book or Shortlist

#### Sections:
1. **Sticky Top Bar** — Back arrow | Chef name | `Shortlist` | `Request Booking` (CTA)
2. **Hero Block** — Large avatar (120px) | Name | Badge chip | Star rating | Total orders | Location | "Available from [date]"
3. **Specializations** — Tag pills: cuisines
4. **About / Bio** — Full bio text
5. **Stats Row** — 3 cards: Avg Rating | Total Engagements | Yrs Experience
6. **Menu Samples** — Grid of dish cards with photo, name, price — sourced from chef's portfolio
7. **Availability Calendar** — Monthly view, green = available, grey = booked
8. **Reviews** — Filter by rating | Review cards: business name + comment + tags + date
9. **Pricing** — ₹/day for full-day | ₹/half-day | Notes field
10. **Similar Chefs** — Horizontal scroll of 4 alternatives
11. **Sticky Bottom Bar (mobile)** — `₹X,XXX/day` | `Request Booking`

**UX Notes:**
- Availability calendar pulls from `availability` table (same as mobile app)
- `Request Booking` scrolls to inline booking mini-form or opens modal
- Share button for sending profile link to team

---

### Authenticated Pages (login required)

---

### PAGE 4: Sign Up / Login `/auth`
**Goal:** Business account creation (separate from individual customer accounts)

#### Sign Up Flow (2 steps):
**Step 1 — Business Details:**
- Business name | Business type (Restaurant / Hotel / Catering / Cloud Kitchen / Other)
- City | GSTIN (optional, unlocks invoice features) | Phone
- `Continue`

**Step 2 — Account Credentials:**
- Full name (owner/manager) | Work email | Password | `Create Account`
- Already have an account? `Sign In`

**Sign In:**
- Email | Password | `Sign In`
- `Forgot password?` link
- Divider + `Sign in with Google`

**UX Notes:**
- Business type sets `role = 'business'` in profiles table
- GSTIN field shows "(Optional) — Required for GST invoices" helper text
- No phone OTP for web — email/password only for simplicity

---

### PAGE 5: Dashboard `/dashboard`
**Goal:** Business command center — at-a-glance overview

#### Layout: Sidebar nav (desktop) + Bottom tab (mobile)

**Sidebar Nav Items:**
- Dashboard (home)
- Browse Chefs
- My Bookings
- Saved Chefs
- Payments & Invoices
- Settings

**Dashboard Content:**
1. **Header** — "Good morning, [Business Name]" | Today's date
2. **Stat Cards Row (4):**
   - Active Bookings (with live count)
   - Chefs Hired (all time)
   - Total Spent (₹ this month)
   - Pending Reviews
3. **Active Bookings Widget** — Table: Chef name | Cuisine | Start date | Status badge | `View` link (up to 3 rows + "See all")
4. **Spend Trend Chart** — Line chart: ₹ spent per month (last 6 months) — Recharts
5. **Quick Actions** — 4 buttons: `Browse Chefs` | `View Invoices` | `Saved Chefs` | `Post a Requirement`
6. **Recent Activity Feed** — Chronological: "Booking confirmed with Priya S." · "Invoice #INV-042 generated" · "Review submitted"
7. **Shortlisted Chefs Preview** — 4 mini chef cards + `See all saved`

**Chart:** Line chart (₹ spend over time) — Recharts, `#0369A1` line, hover tooltip

---

### PAGE 6: Hire a Chef (Booking Flow) `/book`
**Goal:** Structured multi-step booking request

#### 3-Step Wizard:

**Step 1 — Requirement Details:**
- Chef type needed: (Dedicated full-day / Event / Trial engagement)
- Cuisine specialization required (multi-select)
- Number of covers / pax
- Kitchen location / address (or "Chef comes to us")
- Special notes (dietary restrictions, theme, equipment available)

**Step 2 — Date & Duration:**
- Date range picker (start–end)
- Time slot: Morning / Evening / Full day
- Recurring? (toggle: Yes → frequency picker)
- Preferred chef from saved list? (optional shortlist picker)

**Step 3 — Review & Confirm:**
- Summary card of requirements
- Estimated budget range (auto-calculated from cuisine + days)
- Contact for this booking (auto-filled from profile, editable)
- `Submit Request` button → triggers chef matching or direct booking

**Post-submit:** Success page + "We'll match you within 2 hours" + `Go to Dashboard`

**UX Notes:**
- Progress stepper at top (Step 1 of 3)
- Back/Next buttons, all steps validated before proceed
- Step 3 shows estimated cost range from similar past bookings

---

### PAGE 7: My Bookings `/bookings`
**Goal:** Full booking history and active tracking

#### Layout: Tab navigation + table/card list

**Tabs:** All | Active | Pending | Completed | Cancelled

**Each booking row (table desktop / card mobile):**
- Chef avatar + name | Cuisine | Dates | Duration | Status badge | Total ₹ | `View Details`

**Status badges:** Pending (amber) · Confirmed (blue) · Active/Cooking (saffron) · Completed (green) · Cancelled (red)

**Actions per row:**
- Pending: `Cancel Request`
- Confirmed: `View Details` | `Contact Chef`
- Completed: `Leave Review` (if not done) | `Re-book`
- Cancelled: `Book Again`

**Filters:** Date range | Cuisine | Status | Sort: Newest / Oldest / Amount

---

### PAGE 8: Booking Detail `/bookings/[id]`
**Goal:** Full context for one engagement

#### Sections:
1. **Header** — Back | "Booking #B-042" | Status badge | Share
2. **Status Timeline** — 5-step progress: Requested → Confirmed → Active → Completed → Reviewed
3. **Chef Block** — Avatar | Name | Badge | Rating | `View Profile` link
4. **Booking Info Card** — Dates | Duration | Cuisine | Covers | Location | Special notes
5. **Financial Summary** — Daily rate × days | Platform fee | GST | **Total**
6. **Payment Status** — Paid / Pending with `Pay Now` CTA if unpaid
7. **Invoice** — `Download Invoice (PDF)` if completed + paid
8. **Actions** — Cancel (if pending) | Leave Review (if completed) | Re-book
9. **Chat / Notes** — Simple message thread between business and chef coordinator

**UX Notes:**
- Invoice download generates GST-compliant PDF via Supabase Edge Function
- Timeline auto-updates via Supabase Realtime subscription

---

### PAGE 9: Payments & Invoices `/payments`
**Goal:** Full financial ledger for the business account

#### Sections:
1. **Summary Cards** — Total Spent (all time) | This Month | Pending Payments | GST Paid
2. **Invoice Table** — Invoice # | Booking | Chef | Date | Amount | GST | Status | `Download`
3. **Payment History** — Transaction log: date | description | amount | method | reference ID
4. **Filters** — Month picker | Status (Paid/Pending/Overdue)
5. **Export** — `Download All (CSV)` | `Download All (PDF)` — for accounting teams

**UX Notes:**
- GST field shown only if GSTIN was entered during signup
- Auto-generates INV-XXX numbered invoices on booking completion
- "Overdue" invoices highlighted in red with `Pay Now` inline

---

### PAGE 10: Saved Chefs `/saved`
**Goal:** Shortlist management — team can collaboratively build a bench

#### Layout: Grid of saved chef cards

**Each card:**
- Avatar | Name | Badge | Rating | Cuisine tags | ₹/day
- "Saved on [date]" | `Remove` (heart toggle) | `Book` | `View Profile`

**Empty state:** "No saved chefs yet" + `Browse Chefs` button

**UX Notes:**
- Multiple business users on same account share the same saved list
- Notes field per saved chef ("Great for Chettinad events")

---

### PAGE 11: Settings `/settings`
**Goal:** Business profile management

#### Tabs:
1. **Business Profile** — Name | Type | City | GSTIN | Logo upload | Save
2. **Account** — Name | Email | Password change | Phone
3. **Team Members** — Add/remove users who can access this business account (owner/manager roles)
4. **Notifications** — Toggle: Email on new match | Booking confirmations | Invoice ready | Payment reminders
5. **Billing** — Current plan | Upgrade | Payment method on file

---

## 5. Navigation Architecture

```
/                          ← Landing (public)
/chefs                     ← Browse all chefs (public)
/chefs/[id]                ← Chef profile (public)
/auth                      ← Sign in / Sign up (public)
/auth/forgot-password
/dashboard                 ← Home (auth)
/book                      ← New booking wizard (auth)
/bookings                  ← All bookings (auth)
/bookings/[id]             ← Booking detail (auth)
/saved                     ← Saved/shortlisted chefs (auth)
/payments                  ← Invoices & payments (auth)
/settings                  ← Account settings (auth)
```

---

## 6. Shared Components Needed

| Component | Used On |
|---|---|
| `ChefCard` | Browse, Dashboard, Saved, Chef profile (similar) |
| `BookingCard` / `BookingRow` | My Bookings, Dashboard widget |
| `StatusBadge` | Bookings everywhere |
| `InvoiceRow` | Payments page |
| `Sidebar` | All auth pages |
| `ChefCardSkeleton` | Browse, Dashboard |
| `StepWizard` | Booking flow |
| `AvailabilityCalendar` | Chef profile |
| `SpendChart` | Dashboard |
| `StarRating` | Chef cards, reviews |

---

## 7. Build Phases

### Phase 1 — Public (Week 1–2)
- [ ] Project setup: Next.js 14 + Tailwind + shadcn/ui + Supabase client
- [ ] Design tokens (colors, fonts) in `tailwind.config`
- [ ] Landing page (`/`)
- [ ] Browse chefs page (`/chefs`)
- [ ] Chef profile page (`/chefs/[id]`)
- [ ] Auth page (`/auth`) — sign up + sign in

### Phase 2 — Auth Core (Week 3–4)
- [ ] Supabase auth middleware (protect `/dashboard`, `/bookings`, etc.)
- [ ] Business onboarding flow (business_profiles table)
- [ ] Dashboard (`/dashboard`) with stat cards + spend chart
- [ ] My Bookings list (`/bookings`)
- [ ] Booking Detail (`/bookings/[id]`)

### Phase 3 — Booking Flow (Week 5)
- [ ] Hire a Chef wizard (`/book`)
- [ ] Saved Chefs page (`/saved`)
- [ ] Review submission modal

### Phase 4 — Payments & Polish (Week 6)
- [ ] Payments & Invoices (`/payments`)
- [ ] PDF invoice generation (Edge Function)
- [ ] Settings (`/settings`) — profile + team + notifications
- [ ] Responsive QA at 375 / 768 / 1024 / 1440px
- [ ] Accessibility audit (WCAG AA)

---

## 8. Database Extensions Needed

The existing Supabase schema needs one new table for business accounts:

```sql
-- Business accounts (restaurants, hotels, etc.)
CREATE TABLE business_profiles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id),
  name        TEXT NOT NULL,
  type        TEXT CHECK (type IN ('restaurant','hotel','catering','cloud_kitchen','other')),
  city        TEXT,
  gstin       TEXT,
  logo_url    TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Extend orders table: add business_id for B2B bookings
ALTER TABLE orders ADD COLUMN IF NOT EXISTS business_id UUID REFERENCES business_profiles(id);

-- Saved chefs for business accounts
CREATE TABLE business_saved_chefs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id      UUID REFERENCES business_profiles(id),
  chef_profile_id  UUID REFERENCES chef_profiles(id),
  notes            TEXT,
  saved_at         TIMESTAMPTZ DEFAULT now(),
  UNIQUE(business_id, chef_profile_id)
);

-- Team members for business accounts
CREATE TABLE business_members (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id  UUID REFERENCES business_profiles(id),
  user_id      UUID REFERENCES auth.users(id),
  role         TEXT CHECK (role IN ('owner','manager','viewer')) DEFAULT 'manager',
  added_at     TIMESTAMPTZ DEFAULT now()
);
```
