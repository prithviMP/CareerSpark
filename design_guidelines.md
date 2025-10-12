# Design Guidelines: LinkedIn Growth AI Platform

## Design Approach

**Selected Approach:** Design System + Modern SaaS Reference  
**Primary Inspiration:** Linear (clean, minimal productivity) + Notion (content-focused) + Buffer (social media scheduling)  
**Rationale:** This is a productivity tool requiring clarity, efficiency, and content-focused layouts. Users need to quickly navigate between content creation, scheduling, and analytics without visual clutter.

## Core Design Principles

1. **Clarity Over Flash** - Information hierarchy guides every decision
2. **Content-First** - Generated posts and personas are the heroes
3. **Efficient Workflows** - Minimize clicks, maximize productivity
4. **Professional Polish** - SaaS-grade quality that builds trust

---

## Color Palette

### Light Mode
- **Primary Brand:** 215 95% 50% (LinkedIn-inspired blue, modern and trustworthy)
- **Primary Hover:** 215 95% 45%
- **Background:** 0 0% 100% (pure white)
- **Surface:** 220 15% 97% (subtle gray for cards)
- **Border:** 220 13% 91%
- **Text Primary:** 222 47% 11%
- **Text Secondary:** 215 16% 47%
- **Success:** 142 71% 45% (for published posts)
- **Warning:** 38 92% 50% (for scheduled posts)

### Dark Mode
- **Primary Brand:** 215 90% 60%
- **Primary Hover:** 215 90% 55%
- **Background:** 222 47% 11%
- **Surface:** 217 33% 17%
- **Border:** 217 20% 25%
- **Text Primary:** 210 40% 98%
- **Text Secondary:** 215 20% 65%

---

## Typography

**Font Stack:** Inter (via Google Fonts CDN)  
**Weights:** 400 (Regular), 500 (Medium), 600 (Semibold), 700 (Bold)

**Scale:**
- Headings: text-3xl (30px), text-2xl (24px), text-xl (20px)
- Body: text-base (16px)
- Small: text-sm (14px), text-xs (12px)
- Line Height: leading-relaxed for body text, leading-tight for headings

---

## Layout System

**Spacing Units:** Tailwind 2, 4, 6, 8, 12, 16 units  
**Common Patterns:**
- Section padding: py-8 md:py-12
- Card padding: p-6
- Element gaps: gap-4, gap-6
- Container: max-w-7xl mx-auto px-4

**Grid System:**
- Dashboard: 12-column grid with gap-6
- Sidebar: Fixed 280px width, collapsible on mobile
- Main content: Flexible with max-width constraints

---

## Component Library

### Navigation
- **Top Bar:** Fixed header with logo, search, user menu (h-16, border-b)
- **Sidebar:** Vertical navigation with icons + labels, collapsible drawer on mobile
- **Active State:** bg-primary/10 text-primary with left border accent

### Cards & Surfaces
- **Post Cards:** White/surface bg, rounded-lg, p-6, shadow-sm hover:shadow-md transition
- **Persona Cards:** Grid layout with avatar, name, stats, and action buttons
- **Dashboard Widgets:** Minimal borders, clear headings, data-focused content

### Forms & Inputs
- **Text Fields:** h-10, rounded-md, border-2 focus:border-primary
- **Textarea:** min-h-32 for content editor
- **Select/Dropdown:** Consistent with text fields, chevron icon
- **Rich Text Editor:** Floating toolbar, minimal formatting options (bold, italic, lists, links)

### Buttons
- **Primary:** bg-primary text-white, rounded-md, px-4 py-2, font-medium
- **Secondary:** border-2 border-primary text-primary bg-transparent
- **Ghost:** text-primary hover:bg-primary/10
- **Sizes:** sm (h-8 px-3), md (h-10 px-4), lg (h-12 px-6)

### Data Display
- **Tables:** Striped rows on hover, sticky headers, responsive scroll
- **Charts:** Use Recharts library with brand color palette
- **Stats:** Large numbers (text-3xl) with labels below (text-sm text-secondary)
- **Badges:** Rounded-full px-3 py-1 text-xs for status indicators

### Modals & Overlays
- **Modal:** max-w-2xl, centered, backdrop blur, slide-up animation
- **Dropdown Menus:** shadow-lg, rounded-lg, py-1, divide-y
- **Toast Notifications:** Bottom-right, auto-dismiss, with icons

---

## Key Screens Layout

### Dashboard
- Sidebar navigation (left)
- Stats overview cards (top, 4-column grid)
- Content calendar/upcoming posts (center)
- Quick actions panel (right sidebar)

### Content Generator
- Two-column layout: persona selector (left 1/3), editor (right 2/3)
- Topic input at top
- Generated variations as tabs below
- Floating action bar (Save, Schedule, Publish)

### Persona Library
- Masonry grid of persona cards (3-4 columns on desktop)
- Each card: avatar, name, analyzed posts count, sample preview
- Hover reveals "Use" and "Edit" actions

### Analytics
- Date range picker (top-right)
- Key metrics row (4 cards)
- Line chart for engagement trends
- Table of top-performing posts below

---

## Micro-interactions

- **Hover States:** Subtle scale (scale-[101]) on cards, bg changes on buttons
- **Loading States:** Skeleton screens for content, spinner for actions
- **Success Feedback:** Green checkmark toast, subtle success animation
- **Transitions:** duration-200 ease-in-out for most interactions

---

## Responsive Behavior

- **Desktop (1024px+):** Full sidebar, multi-column layouts
- **Tablet (768px-1023px):** Collapsible sidebar, 2-column max
- **Mobile (<768px):** Bottom navigation, single column, stacked cards

---

## Accessibility

- Maintain WCAG AA contrast ratios (4.5:1 minimum)
- Dark mode auto-respects system preferences
- Keyboard navigation with visible focus rings (ring-2 ring-primary)
- ARIA labels on icon-only buttons
- Form validation with clear error messages

---

## Images

**No hero image needed** - This is a dashboard-focused application, not a marketing site. Any imagery should be:
- User avatars (circular, 40px-64px)
- Persona creator profile pictures
- LinkedIn post preview thumbnails
- Empty state illustrations (subtle, brand-colored line art)