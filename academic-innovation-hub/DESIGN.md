---
name: Academic Innovation Hub
colors:
  surface: '#fcf8ff'
  surface-dim: '#dad7f3'
  surface-bright: '#fcf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f2ff'
  surface-container: '#efecff'
  surface-container-high: '#e8e5ff'
  surface-container-highest: '#e2e0fc'
  on-surface: '#1a1a2e'
  on-surface-variant: '#584237'
  inverse-surface: '#2f2e43'
  inverse-on-surface: '#f2efff'
  outline: '#8c7166'
  outline-variant: '#e0c0b2'
  surface-tint: '#a04100'
  primary: '#a04100'
  on-primary: '#ffffff'
  primary-container: '#f37021'
  on-primary-container: '#541f00'
  inverse-primary: '#ffb693'
  secondary: '#0062a2'
  on-secondary: '#ffffff'
  secondary-container: '#62b0fe'
  on-secondary-container: '#004270'
  tertiary: '#346b00'
  on-tertiary: '#ffffff'
  tertiary-container: '#63a82c'
  on-tertiary-container: '#183600'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbcb'
  primary-fixed-dim: '#ffb693'
  on-primary-fixed: '#341000'
  on-primary-fixed-variant: '#7a3000'
  secondary-fixed: '#d1e4ff'
  secondary-fixed-dim: '#9dcaff'
  on-secondary-fixed: '#001d35'
  on-secondary-fixed-variant: '#00497c'
  tertiary-fixed: '#acf771'
  tertiary-fixed-dim: '#91da59'
  on-tertiary-fixed: '#0b2000'
  on-tertiary-fixed-variant: '#265100'
  background: '#fcf8ff'
  on-background: '#1a1a2e'
  surface-variant: '#e2e0fc'
typography:
  display-lg:
    fontFamily: Hanken Grotesk
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Hanken Grotesk
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 32px
  section-gap: 64px
---

## Brand & Style

The design system is engineered for a high-trust internship marketplace that bridges the gap between academic rigor and professional energy. It targets a dual audience: ambitious students seeking career milestones and industry partners looking for top-tier talent.

The visual direction is **Corporate / Modern** with a focus on **Glassmorphism** for data-heavy elements. The style prioritizes clarity and institutional authority while using vibrant gradients and soft elevation to feel accessible and forward-thinking. It evokes a sense of "prestige meets opportunity," ensuring that the UI feels like a premium gateway to professional life rather than a standard administrative tool.

## Colors

The palette is anchored by a high-energy "FPT Orange" used strategically for primary actions and brand presence. "FPT Blue" provides a stabilizing, professional contrast for informational elements and secondary navigation. 

"FPT Green" is reserved for success states and growth-related metrics, reinforcing a positive feedback loop for students. The neutral "FPT Dark" provides deep contrast for the sidebar and structural elements, while "FPT Slate" ensures long-form reading comfort for job descriptions and academic requirements. Backgrounds use a soft "FPT Gray" to reduce eye strain and allow white card elements to pop via elevation.

## Typography

This design system uses a dual-font strategy. **Hanken Grotesk** is used for headlines and display text to provide a sharp, contemporary, and geometric professional look. **Inter** is used for body copy and UI labels for its exceptional legibility in data-heavy environments.

Headlines use tight letter spacing and heavy weights to command attention, while body copy maintains a generous line height for readability during deep-reading tasks like reviewing internship contracts or student resumes.

## Layout & Spacing

The layout follows a **Fixed Grid** model for desktop, centered on the screen to maintain a structured, institutional feel. It utilizes a 12-column system with 24px gutters.

- **Desktop (1280px+):** 12 columns, 32px margins. 
- **Tablet (768px - 1279px):** 8 columns, 24px margins. Content reflows into vertical stacks for cards.
- **Mobile (<768px):** 4 columns, 16px margins. Sidebar transitions to a bottom navigation bar or a hamburger menu.

Spacing is based on an 8px rhythmic scale. Components and internal card padding should default to 24px (`3 * base`) to ensure a spacious, airy feel that balances the density of internship listings.

## Elevation & Depth

Visual hierarchy is established through a combination of **Ambient Shadows** and **Glassmorphism**. 

1.  **Level 0 (Background):** `FPT Gray` (#F8F9FA).
2.  **Level 1 (Cards/Surface):** White (#FFFFFF) with a soft, diffused shadow (0px 4px 20px rgba(26, 26, 46, 0.05)).
3.  **Level 2 (Active/Hover):** Slightly more pronounced shadow and a 1px border of `FPT Orange` at 10% opacity.
4.  **Glass Layers (Stats/Modals):** Surfaces use a background blur (12px) and 80% opacity white fill to create a sense of lightness and technical sophistication, especially for "Quick Stats" widgets over the hero gradient.

Avoid heavy black shadows; use the brand's neutral `FPT Dark` with low opacity (5-10%) for a cleaner, modern look.

## Shapes

The design system employs a **Rounded** shape language to feel welcoming and modern. 

- **Cards:** Use `rounded-2xl` (1.5rem) to soften the density of information.
- **Buttons & Inputs:** Default to `rounded-lg` (0.5rem) for a professional yet approachable touch.
- **Badges/Status Tags:** Always use pill-shaped (`rounded-full`) geometry to differentiate them from interactive buttons.
- **Avatars:** Circular icons for students; `rounded-lg` for company logos to preserve brand integrity.

## Components

### Buttons
- **Primary:** Solid `FPT Orange` with white text. On hover, apply a subtle scale-up (1.02x) and darken the hex slightly.
- **Secondary:** Outlined `FPT Blue` with a 2px stroke.
- **Ghost:** No background, `FPT Blue` text, for tertiary actions.

### Cards
- Standard internship cards must feature a `rounded-2xl` geometry, Level 1 shadow, and a 4px left-border accent using the `Card Accent` gradient to denote "Featured" or "New" posts.

### Input Fields
- Inputs use a soft `FPT Gray` fill with no border by default. On focus, they transition to a white background with a 2px `FPT Blue` stroke and a soft glow.

### Status Badges
- **Approved/Success:** Pill-shaped, `FPT Green` (10% opacity) background with `FPT Green` text.
- **Pending/Warning:** Pill-shaped, `FPT Orange` (10% opacity) background with `FPT Orange` text.
- **Info/Blue:** Pill-shaped, `FPT Blue` (10% opacity) background with `FPT Blue` text.

### Sidebar
- The sidebar utilizes the `Sidebar` vertical gradient. Navigation items should have a 4px "FPT Orange" vertical indicator on the left side when active, with text transitioning from white to orange.

### Stats Widgets
- Use Glassmorphism effects: `backdrop-filter: blur(10px)`, white background at 70% opacity, and a thin 1px white border at 20% opacity.