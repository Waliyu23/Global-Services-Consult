# Tech Spec — Global Services Consult (GSC) Website

## Dependencies

### Production

| Package | Version | Purpose |
|---------|---------|---------|
| react | ^19 | UI framework |
| react-dom | ^19 | DOM renderer |
| react-router-dom | ^7 | Multi-page client-side routing (7 pages) |
| framer-motion | ^12 | Scroll-triggered animations, page transitions, form step animations, hero entrance sequences |
| lucide-react | ^0.469 | Icon library (all UI icons) |
| react-countup | ^6 | Animated number count-up for stat cards |
| react-intersection-observer | ^9 | Scroll-trigger detection for reveals and count-up triggers |

### Development

| Package | Version | Purpose |
|---------|---------|---------|
| vite | ^6 | Build tool |
| @vitejs/plugin-react | ^4 | React support for Vite |
| tailwindcss | ^4 | Utility-first CSS |
| @tailwindcss/vite | ^4 | Tailwind Vite plugin |
| typescript | ^5.7 | Type checking |
| @types/react | ^19 | React type definitions |
| @types/react-dom | ^19 | ReactDOM type definitions |

### Fonts

Google Fonts loaded via CDN in index.html:
- **Montserrat** (400, 600, 700) — display/headings
- **Inter** (400, 500, 600, 700) — body/UI

No npm font packages needed.

---

## Component Inventory

### Layout (shared across pages)

| Component | Source | Notes |
|-----------|--------|-------|
| Navigation | Custom | Sticky header with dropdown menus (Services, Opportunities), mobile hamburger overlay, two CTA buttons. Desktop dropdowns use CSS hover + click-outside via ref. |
| Footer | Custom | 4-column layout, WhatsApp CTA button, social icons. |
| PageHero | Custom | Reusable page hero banner (about, services, opportunities, resources, contact, apply). Accepts breadcrumb, title, subtitle, background image, and height variant via props. |
| CTABanner | Custom | Reusable blue-background CTA section used on every page. Accepts heading, description, button text, and link via props. |
| SectionHeading | Custom | Eyebrow + H2 + description block. Accepts alignment (center/left) via prop. |

### Reusable Components

| Component | Source | Used On |
|-----------|--------|---------|
| ServiceCard | Custom | Home, Services listing |
| TestimonialCard | Custom | Home, About |
| BlogCard | Custom | Resources |
| OpportunityCard | Custom | Home (featured), Opportunities |
| StatCard | Custom | Home (with count-up animation) |
| TeamCard | Custom | About |
| ContactCard | Custom | Contact |
| ProcessStep | Custom | Home |
| FAQItem | Custom | Home |
| ScrollReveal | Custom wrapper | All pages — wraps any element with intersection-observer-triggered fade+slide-up animation. Configurable delay and direction. |

### Form Components

| Component | Source | Notes |
|-----------|--------|-------|
| AppointmentForm | Custom | Contact page — standard 7-field form with inline validation on blur. 2-col grid on desktop. |
| ApplicationForm | Custom | Apply page — 4-step wizard with step indicator, per-step validation, file upload drag-and-drop zones, checkbox groups, dynamic form content per step. State machine with next/back navigation and final submit with success/error states. |
| FileUploadZone | Custom | Apply page — drag-and-drop area with active state on drag-over, file preview with remove button. Used 3 times in Step 4. |

### Hooks

| Hook | Purpose |
|------|---------|
| useScrollReveal | IntersectionObserver logic extracted for ScrollReveal wrapper. Returns ref + inView boolean. Configurable threshold. |
| useFormValidation | Shared validation logic (required, email format, phone format, future date). Used by both forms. |

---

## Animation Implementation

| Animation | Library | Approach | Complexity |
|-----------|---------|----------|------------|
| Scroll-triggered reveals (global) | framer-motion + react-intersection-observer | ScrollReveal wrapper component. Uses `whileInView` with `once: true`. Children stagger via delay prop (0.1–0.2s increments). | Low |
| Hero entrance sequence | framer-motion | AnimatePresence + staggered children. Eyebrow 0.3s → heading 0.5s → description 0.7s → CTAs 0.9s. | Low |
| Number count-up | react-countup | StatCard wraps CountUp component, triggered by intersection observer. Duration 2s. | Low |
| Process step connectors | framer-motion | SVG line elements animated with `pathLength` from 0 → 1, triggered by scroll. | Medium |
| Process step circle scale | framer-motion | `scale: 0.5 → 1` with `whileInView`. | Low |
| Page transitions | framer-motion | AnimatePresence wrapping Routes with opacity fade (0.3s). | Low |
| Mobile nav overlay | framer-motion | Slide-in from right (translateX: 100% → 0) with fade. | Low |
| Dropdown menus | CSS transitions | Opacity + translateY(-10px → 0), 0.2s ease. Pure CSS hover + click-outside handling. | Low |
| Form step transitions | framer-motion | AnimatePresence per step content. Fade + slight translateX on direction change (next/back). | Medium |
| Button hovers | CSS transitions | All 0.3s ease. Pure Tailwind `transition-all duration-300`. | Low |
| Card hovers | CSS transitions | Border color, box-shadow, image scale (overflow-hidden container). Pure CSS. | Low |
| FAQ accordion | framer-motion | `AnimatePresence` + `motion.div` with dynamic height animation. Plus icon rotates 45° via CSS transition. | Low |
| Back-to-top button | framer-motion + CSS | Appears after 400px scroll (state toggle). Fixed position, opacity transition. Smooth scroll via native `scrollTo`. | Low |
| Featured article image hover | CSS | `scale(1.02)` within `overflow-hidden` container. Pure CSS. | Low |
| Blog card image hover | CSS | `scale(1.05)` within `overflow-hidden` container. Pure CSS. | Low |

---

## State & Logic Plan

### Application Form — Multi-Step Wizard State Machine

The 4-step form on the Apply page is the most complex stateful component. Four pieces of state managed via `useState`:

1. **`currentStep: number`** — active step (1–4). Drives which form fields render, step indicator styling, and which nav buttons appear.
2. **`formData: Record<string, any>`** — accumulated data across all steps. Updated via `setFormData(prev => ({ ...prev, [field]: value }))` pattern. Persists across step navigation.
3. **`stepErrors: Record<string, string>`** — per-field validation errors for the current step. Cleared on each step change. Populated by validation function on "Next" click.
4. **`submitStatus: 'idle' | 'submitting' | 'success' | 'error'`** — submission lifecycle. On success, replaces form with success message.

Validation runs only on the current step when "Next" is clicked. Each step defines its required fields and validation rules. If validation fails, scroll to first error.

File upload state is local to each FileUploadZone component (file list, drag-active boolean). Files are accumulated in formData.files on change.

### Navigation — Dropdown & Mobile Menu

Three related state flags:
- **`activeDropdown: string | null`** — which nav dropdown is open ("services" or "opportunities"). Desktop only. Set on hover, cleared on mouse-leave. Click-outside via document event listener.
- **`mobileMenuOpen: boolean`** — mobile overlay toggle. Controlled by hamburger button.
- **`scrolled: boolean`** — whether page has scrolled past hero. Optional: could add subtle nav shadow/background change.

### Opportunities — Filter State

- **`activeCategory: string`** — selected filter tab ("all", "scholarships", "conferences", etc.). Filters displayed cards client-side from static data array.
- **`searchQuery: string`** — text input for keyword filtering. Combined with category filter via `Array.filter()`.
- **`currentPage: number`** — pagination state. Simple client-side pagination (12 cards per page).

### Resources — Category Filter

- **`activeCategory: string`** — same pattern as Opportunities but with blog-specific categories. Client-side filtering of static blog data.

### Smooth Scroll — Anchor Links

All anchor links (e.g., homepage section navigation, "scroll to top") use a shared `scrollToElement(id)` utility that calls `element.scrollIntoView({ behavior: 'smooth', block: 'start' })` with an 80px offset for the fixed nav height. Applied via `onClick` handlers.

---

## Other Key Decisions

### Routing

React Router v7 with `BrowserRouter`. Seven routes defined:
`/`, `/about`, `/services`, `/opportunities`, `/resources`, `/contact`, `/apply`.

`App.tsx` contains the router, Navigation, Footer, and `AnimatePresence`-wrapped route outlet. Navigation and Footer render on every page.

### File Upload

No external upload library needed. The 3 file drop zones on the Apply page use native HTML5 drag-and-drop API (`onDragOver`, `onDragLeave`, `onDrop`) plus hidden `<input type="file">` triggered by click. Files stored in component state as `File[]` — no upload to server (form submission is client-side only for this static build).

### Google Map

Embedded via `<iframe>` with Google Maps embed URL. No Google Maps JS SDK or API key needed. Map overlay card positioned absolutely over the iframe.

### WhatsApp Integration

WhatsApp button links to `https://wa.me/[phone]` format. No WhatsApp Business API integration needed.

### Backend

Opportunities and blog posts are stored in Supabase (Postgres + Auth + Storage) and managed from the admin dashboard at `/admin`. See `app/README.md` for setup and the security model.

The Appointment and Application forms are still client-side mock (no API calls): they show a success state without network requests.

### No shadcn/ui

The design has a fully custom, specific visual language (pill buttons, 16px border-radius cards, exact color palette). Using shadcn would require heavy overrides. All components built custom with Tailwind.
