---
name: Warm Utilitarian Care
colors:
  background: '#F8FAFC'
  foreground: '#0F172A'
  card: '#FFFFFF'
  card-foreground: '#0F172A'
  popover: '#FFFFFF'
  popover-foreground: '#0F172A'
  primary: '#0D5F4D'
  primary-hover: '#094437'
  primary-foreground: '#FFFFFF'
  secondary: '#EFF6FF'
  secondary-foreground: '#1E3A8A'
  tertiary: '#C2410C'
  tertiary-foreground: '#FFFFFF'
  muted: '#F1F5F9'
  muted-foreground: '#334155'
  accent: '#ECFDF5'
  accent-foreground: '#065F46'
  destructive: '#991B1B'
  destructive-surface: '#FEF2F2'
  destructive-border: '#FCA5A5'
  border: '#CBD5E1'
  input: '#64748B'
  ring: '#0D5F4D'
  status-pending-bg: '#F8FAFC'
  status-pending-text: '#334155'
  status-pending-border: '#94A3B8'
  status-reserved-bg: '#FFF7ED'
  status-reserved-text: '#9A3412'
  status-reserved-border: '#FDBA74'
  status-purchased-bg: '#EFF6FF'
  status-purchased-text: '#1E40AF'
  status-purchased-border: '#93C5FD'
  status-shipped-bg: '#ECFDF5'
  status-shipped-text: '#065F46'
  status-shipped-border: '#6EE7B7'
  status-unavailable-bg: '#FEF2F2'
  status-unavailable-text: '#991B1B'
  status-unavailable-border: '#FCA5A5'
  whatsapp: '#15803D'
  whatsapp-hover: '#166534'
  whatsapp-foreground: '#FFFFFF'
typography:
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-xl-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 34px
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 28px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
rounded:
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-desktop: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
---

# Design system: Warm Utilitarian Care

**Assisted Shopping Platform: ComproParaTi** · **Version:** 1.13 · **Date:** December 17, 2026

Part of the project documentation ([readme](readme.md)). This document owns the visual design: tokens, components, and layout. Behavior, screens, and interface text are defined in [UX design](docs/02-UX-DESIGN.md) and the [PRD](docs/01-PRD.md); where they differ from this document or from the Stitch screens, they take precedence.

- **Target:** web application, mobile first from 360px, with a responsive desktop layout that reuses the same components.
- **Foundation:** a custom shadcn/ui theme on Tailwind CSS ([Architecture §1.6](docs/03-ARCHITECTURE.md#16-dependencies)). The tokens in the front matter map to the theme's CSS variables.

## Brand & Style

This design system delivers a reassuring, human-centric assisted shopping experience built for older adults, cross-border family shoppers, and users with low digital literacy. Trust is established not through decorative flair, but through legibility, generous touch targets, immediate status comprehension, and interactions that never leave a user feeling trapped or confused.

The visual style is **Warm Modern Utilitarianism**:
- **Radical Clarity**: Every control states what it does. There are no icon-only controls, except the header's avatar, which opens Profile ([Navigation](#navigation)): action buttons pair an icon with a text label, and filter chips and menu items may be text only. There are no fragile micro-gestures, and no floating form labels that vanish or shrink when tapped.
- **Supportive Tactility**: Interactive controls are 48px to 56px tall, with friendly rounded corners and borders that clearly separate interactive regions.
- **Multimodal Feedback**: Visual cues never rely on color alone. Statuses, state changes, and warnings combine color with an icon and plain-language text.
- **Calm Resilience**: Undo patterns and one-tap bridges to WhatsApp protect users from costly mistakes.

### Content Constraints
- Show only what the PRD defines; [PRD §5](docs/01-PRD.md#5-scope) and [§18](docs/01-PRD.md#18-future-features) list what is out of scope. Do not add prices, payments, stock levels, delivery-time estimates, package tracking, a group wall, or in-app chat. There is no urgency field; urgency goes in notes (FR-13).
- Never promise a notification the product does not send. Members get a daily summary email (BR-31); buyers are told about changes on WhatsApp by a person (FR-35).
- A person (recipient) has only a name, detail rows, and notes (FR-09). Do not add photos, ages, or relationships.
- Never show rule or requirement IDs (such as `BR-15`) in the interface.
- Dates follow the user's language (Spanish: "18 de octubre de 2026" or 18/10/2026). Do not hard-code country names or destinations.
- All interface text comes from the translation files, using the strings in [UX §2.10](docs/02-UX-DESIGN.md#210-spanish-interface-strings).

## Colors

All text meets WCAG 2.1 AA ([UX §2.8](docs/02-UX-DESIGN.md#28-accessibility-language-and-responsive-behavior)): at least 4.5:1 for text and 3:1 for the borders of form controls.

### Core Roles
- **Primary (`#0D5F4D`)**: Deep spruce emerald. Primary buttons, active navigation, checked controls, and focus rings. Hover and active: `#094437`.
- **Secondary (`#EFF6FF` surface, `#1E3A8A` text)**: Information callouts and secondary highlights.
- **Tertiary (`#C2410C`)**: Warm terracotta, used sparingly for attention states such as the "Actualizado" tag.
- **Accent (`#ECFDF5` surface, `#065F46` text)**: Confirmation and reassurance notices.
- **Destructive (`#991B1B` text and icons, `#FEF2F2` surface, `#FCA5A5` border)**: Delete and remove actions, and field errors.
- **Neutrals**: Canvas `#F8FAFC`, cards `#FFFFFF`, muted surfaces `#F1F5F9`, primary text `#0F172A`, secondary text `#334155`.
- **Borders**: Cards and dividers use `#CBD5E1`. Inputs, checkboxes, and radio buttons use `#64748B`, so their edges reach 3:1 against white.

### Status Color Pairing Rules
Each status from BR-22 has one style, used everywhere: an icon, the label from [UX §2.5](docs/02-UX-DESIGN.md#25-item-statuses-and-actions), and its colors.
- **Pending (Pendiente)**: `#F8FAFC` base, `#334155` text, `#94A3B8` border, empty circle `○`.
- **Reserved (Reservado)**: `#FFF7ED` base, `#9A3412` text, `#FDBA74` border, half-filled circle `◐`.
- **Purchased (Comprado)**: `#EFF6FF` base, `#1E40AF` text, `#93C5FD` border, solid circle `●`.
- **Shipped (Enviado)**: `#ECFDF5` base, `#065F46` text, `#6EE7B7` border, truck or package icon.
- **Unavailable (No disponible)**: `#FEF2F2` base, `#991B1B` text, `#FCA5A5` border, warning triangle `⚠`.

### WhatsApp Action Color
WhatsApp buttons use `#15803D` with white text (5.0:1), hover `#166534`. The brighter brand greens fail the contrast minimum with white text.

## Typography

**Plus Jakarta Sans** is used for headlines, body copy, and controls, loaded with `next/font`.

- **Text floor**: All text is at least `16px`, including helper text, character counters, and status chips ([UX §2.1](docs/02-UX-DESIGN.md#21-design-principles)). Paragraphs and list descriptions use `17px` (`body-lg`) to `18px` (`body-xl`).
- **Headings**: Weights `600` and `700`; `headline-xl-mobile` replaces `headline-xl` below 768px.
- **Persistent Labels**: Form labels use `label-lg` (`16px`, semibold), always visible above the field. Required fields are marked with `*` after the label, hidden from screen readers, which hear the field's own required state instead.

## Layout & Spacing

The layout is **mobile first**, built for 360px to 390px viewports. Desktop uses the same components and screen layouts; only the navigation and the Lists screen change.

### Touch and Interaction Targets
- **48px Minimum Rule**: Every clickable element, including buttons, filter chips, list rows, bottom bar items, checkboxes, and quantity steppers, has a tap area of at least `48px × 48px`. Primary buttons are `52px` to `56px` tall.
- **Separation**: Adjacent interactive controls are at least `8px` apart.
- **Links in running text**: A link inside a sentence or paragraph keeps the text's line height and wraps with it, so it is exempt from the 48px rule, as WCAG 2.2 success criterion 2.5.8 exempts inline targets. Links that stand on their own, such as Welcome's links and the public pages' footer, follow the rule, and so do links next to a form's controls, such as the Terms of Service and Privacy Policy links on One last step.

### Responsive Layout Model
- **Mobile (< 768px)**:
  - One scrolling column with a `16px` page margin.
  - Bottom navigation bar, at least `64px` tall, with icon and text tabs (see [Navigation](#navigation)).
  - Bottom sheets for short tasks, such as Mark as shipped and the buyer note.
  - On Lists, the **+ Agregar** floating button sits `16px` above the bottom bar. Until the page's JavaScript runs, it may sit higher, so the bar never covers it.
- **Tablet & Desktop (≥ 768px)**:
  - The bottom bar becomes a left sidebar (`260px` to `280px`) with the same tabs.
  - Other screens keep the mobile column, centered, up to `640px` wide.
  - From `1024px`, Lists and the item page show the list (`380px` to `420px`) and the selected item page side by side, in a content area up to `1120px` wide. From `768px` to `1023px`, they keep the centered column.
  - Page margins grow to `32px` and column gutters to `24px`.

## Navigation

Which tabs appear, and when, is defined in [UX §2.2](docs/02-UX-DESIGN.md#22-navigation). The header has the group selector on the left and **Actualizar** (↻) and the user's avatar on the right. Tabs pair an icon with text. Tab labels stay at `16px` and are never cut off, so the bottom bar grows to fit them. Each tab is as wide as its label's longest word plus `5px` on each side, so labels in neighboring tabs are at least `10px` apart, plus an equal share of the space left, and at least `48px`. From `360px`, with up to five tabs, a label takes at most two lines and no word breaks; on a narrower screen, a word breaks only when the longest words don't fit the bar together.

## Elevation & Depth

Hierarchy relies on **tonal layering and borders** instead of heavy shadows.

### Elevation Levels
- **Level 0 (Canvas)**: `#F8FAFC`.
- **Level 1 (Cards)**: `#FFFFFF` with a `1.5px` `#CBD5E1` border and a soft shadow (`0 2px 4px rgba(15, 23, 42, 0.04)`).
- **Level 2 (Floating controls and headers)**: the floating **+ Agregar** button, the fixed header, and sticky action bars. Shadow: `0 4px 12px rgba(15, 23, 42, 0.08), 0 1px 3px rgba(15, 23, 42, 0.06)`.
- **Level 3 (Sheets and dialogs)**: shadow `0 12px 32px rgba(15, 23, 42, 0.16)` over a `rgba(15, 23, 42, 0.5)` backdrop.

### Border Hierarchy
- Resting cards use `1.5px` `#CBD5E1`.
- Active selections and highlighted cards use a `2px` `#0D5F4D` border.

## Shapes

One radius scale is used on every screen size:
- **sm (`6px`)**: Small tags and indicator pips.
- **md (`8px`)**: Inputs, selects, checkboxes, radio tiles, and nested rows.
- **lg (`12px`)**: Buttons, item cards, and list rows.
- **xl (`16px`)**: Section-level cards and other top-level containers, bottom sheets (top corners), and dialogs.
- **full (`9999px`)**: Status chips, filter chips, avatars, and the floating **+ Agregar** button.

## Components

Components are shadcn/ui components in `src/components/ui`, styled with these tokens. Icons come from `lucide-react`; the Material Symbols names in the Stitch code are only hints. `lucide-react` has no brand logos: WhatsApp buttons use a message icon with the text "Escribir por WhatsApp", and the Google button draws Google's logo in the code. The ComproParaTi logo is also drawn in the code ([Logo](#logo)).

### Focus
Every interactive element shows a visible focus ring on keyboard focus: `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`.

### Buttons
- **Size**: At least `48px` tall (`52px` for primary actions), `20px` horizontal padding, `16px` semibold text, icon plus text.
- **Primary**: `#0D5F4D` fill, white text; hover `#094437`.
- **Secondary**: `#FFFFFF` surface, `2px` `#CBD5E1` border, `#0F172A` text; hover `#F1F5F9`.
- **WhatsApp**: `#15803D` fill, white text, message icon, text "Escribir por WhatsApp"; at least `52px` tall.
- **Destructive**: `#FEF2F2` surface, `#991B1B` text, `1.5px` `#FCA5A5` border. Signing out is not a destructive action and uses the secondary style.
- **Google**: the secondary style at `52px`, with Google's four-color "G" drawn in the code, since `lucide-react` has no brand logos.
- **Disabled and Busy**: A disabled button drops to 60% opacity and ignores taps. While its action runs, a button is disabled or marked busy for screen readers. Save, Sign out, Continue with Google, and One last step's **Continue** also change their text to say what is happening, and **Continue** shows a spinning loader when the user hasn't asked for less motion.

### Status Chips
- **Shape**: `rounded-full`, at least `32px` tall, padding `6px 14px`.
- **Content**: The status icon and label in `16px` semibold, using the tokens in [Status Color Pairing Rules](#status-color-pairing-rules).
- Chips that only show a status are not interactive. Filter chips are buttons and follow the 48px rule.
- **Filter Chips**: At least `48px` tall, `rounded-full`, `1.5px` border, padding `8px 16px`, `16px` semibold text. Unchosen, a chip is white with a `#CBD5E1` border and turns `#F1F5F9` on hover; a status filter wears its status's colors and shows its count, such as "Reservado (2)". The chosen chip is filled with `#0D5F4D` and white text. The color changes at once, with no transition.
- **Chip Rows**: Each row of filter chips has a `label-lg` label above it in `#334155` and wraps onto more lines instead of scrolling sideways.

### Input Fields & Selectors
- **Size**: At least `50px` tall, padding `14px 16px`, text `16px` to `17px` (which also prevents zoom on iOS Safari).
- **Labels**: Always visible above the field in `label-lg`, with optional help text below. Character counters appear only near a field's limit (BR-32, [UX §2.7](docs/02-UX-DESIGN.md#27-empty-states-loading-and-errors)).
- **Borders**: Resting `1.5px` `#64748B`; focus `2px` `#0D5F4D`; error `2px` `#991B1B` with a warning icon and a plain-language message under the field.
- **Dates**: native date picker, displayed in the user's language format.
- **Selects**: Native selects with the input's style, so the phone's own picker opens. Every select draws its own `20px` chevron in `#334155`, `16px` from the right edge, in place of the browser's arrow, so it looks the same on every browser. With a mouse or trackpad, in a browser with the customizable select (`appearance: base-select`), the list a select opens is styled as the [Dropdown Menu](#dropdown-menu): the popover, its items, and the chosen item with its check mark, keeping `16px` from the screen's edge. The styles are in `src/app/globals.css`. On a touch screen the phone's own picker opens, and other browsers show their own list.
- **Leading Icon**: The quick-add field on Lists shows a decorative cart icon `16px` inside its left edge, and its text starts after the icon.
- **Phone Field** (`src/components/phone-field.tsx`): A phone number as one group, used for the WhatsApp number and for the receiver's phone in the address form, each with its own legend: a `label-lg` legend marked `*`, then a country select and the number field, each with its own `body-md` label. From `640px` they sit side by side, the country taking two fifths of the width; below, they stack. The country list has every country with its calling code, named by the browser in the page's language, and the number is formatted as the user types. One error message appears under the group.

### Checkboxes & Radio Controls
- **Size**: `24px × 24px` box inside a row or tile at least `48px` tall; tapping the label toggles it.
- **Style**: Unchecked: white with a `2px` `#64748B` border. Checked: `#0D5F4D` fill with a white check mark.
- **Checkbox Tile**: On One last step, the whole terms row is the checkbox's label: a `#F1F5F9` tile with `8px` radius, `16px` padding, and `body-lg` text, with the box aligned to the first line.
- **Language Switch** (`src/components/language-switch.tsx`): Español and English as two radio options side by side, each named in its own language, at least `48px` tall and `8px` apart; the arrow keys move between them. It has two looks:
  - **Default** (Profile): a visible `label-lg` legend over a `#F1F5F9` track (`12px` radius, `4px` padding) split into two equal options with `8px` radius. The current language is filled with `#0D5F4D`, in white text with a check mark; the other turns white on hover.
  - **Compact** (Welcome, top right): the legend is read only by screen readers. The track is a pill with a `1.5px` `#CBD5E1` border; the current language is a white pill with the Level 1 shadow and a `#0D5F4D` check mark, and the other is in `#334155` text.
- **Switch** (`src/components/ui/switch.tsx`): An on/off track `56px × 32px`, `rounded-full`, with a `2px` `#64748B` border on `#F1F5F9`; when on, the track and border turn `#0D5F4D`. The `24px` white thumb has the Level 1 shadow. The tap area reaches `8px` beyond the track, so it is `48px` tall. On Profile, its label and help text sit to its left.

### Cards & List Rows
- **Card**: `#FFFFFF`, `1.5px` `#CBD5E1` border, `16px` to `20px` padding. Section-level cards, such as the account and settings cards, the quick-add card, the Welcome and One last step cards, and the empty state, use the `xl` (`16px`) radius; item cards and list rows use `lg` (`12px`).
- **Item Card**: Item name in `headline-md` or `body-xl`, "Para {persona}", quantity, and the status chip at the top right. Actions such as Edit and Delete live on the item page, not on the card.
- **List Rows**: Whole row tappable, at least `48px` tall, with a chevron (`›`) when it opens a page.
- **Updated Tag**: An item edited after it was reserved shows an "Actualizado" tag in tertiary (`#C2410C`) to its buyer until they open it.
- **Item Card Parts**: A `40px` circle on the left wears the status's colors and icon; it is decorative, since the chip names the status. The quantity is a small tag on `#EFF6FF` with `#1E3A8A` text and `6px` radius. An unavailable item's whole card takes the unavailable surface and border. The chip moves under the name when the name would get too narrow to read.
- **Quick-Add Card** (Lists): A card (`16px` radius, `16px` padding) holding the `label-lg` label, the field with its leading cart icon, and a primary **Agregar** button on the same row. Errors and the character counter appear under the row.
- **Account Card** (Profile): A card (`16px` radius, `20px` padding) with the user's initials in a `64px` `#0D5F4D` circle (`headline-md`, white), then the name in `headline-md` and the email in `body-md` `#334155` text after a mail icon in `#1E3A8A`. The name and email wrap rather than being cut off. The card is left out when the user has neither.
- **Settings Card** (Profile): A card (`16px` radius, `20px` padding, `20px` between its parts) headed by a `headline-md` title with a `24px` icon before it: a message icon in `#15803D` for contact, sliders in `#0D5F4D` for preferences, and a user-settings icon in `#334155` for the account. Each card is a region named by its heading.

### Collapsible Groups & Sheets
- **Collapsible Section Header**: Full-width bar at least `52px` tall with a disclosure arrow, title, and count (for example `▸ Enviados (8)`).
- **Tinted Bar**: On Lists, the Shipped header uses the `#EFF6FF` surface with a `1.5px` border in `#1E3A8A` at 30% opacity (60% on hover), `16px` radius, and `headline-md` text; the arrow turns to point down when the section is open.
- **Bottom Sheets**: `16px` top corners, a `36px × 5px` `#94A3B8` handle, a close button, and the confirm button fixed at the bottom. On desktop they open as centered dialogs.
- **Sheet Focus**: When a sheet opens, at every screen size, keyboard focus goes to its close button. Below 768px, a sheet never moves first focus to a text field, because the on-screen keyboard would cover the sheet. First focus is never on a destructive action.

### Toast
Confirms an action that succeeded, with the message that action defines; when it appears and how long it stays are in [UX §2.7](docs/02-UX-DESIGN.md#27-empty-states-loading-and-errors). Errors never use a toast. Built in `src/components/ui/toast.tsx` on the Toast primitive in `radix-ui`.
- **Style**: Accent surface `#ECFDF5`, `#065F46` text and check icon, `lg` (`12px`) radius, `12px 16px` padding, `body-md` text, and the Level 2 shadow.
- **Placement**: Below 768px, full width inside the `16px` page margins, `16px` above the bottom bar. From 768px, at the bottom right of the content area, up to `400px` wide and `24px` from its edges. One toast at a time; a new one replaces the last.
- **Close**: A **Cerrar** button with an X icon and its text, at least `48px × 48px`.

### Dropdown Menu
Built in `src/components/ui/dropdown-menu.tsx` on the Dropdown Menu primitive in `radix-ui`, and used by the group selector, the list menu, and the item page's menu.
- **Style**: A white popover with a `1.5px` `#CBD5E1` border, `16px` radius, `6px` padding, and the Level 2 shadow. It is at least `224px` wide, never wider than the screen less `32px`, and scrolls when it is taller than the space available.
- **Items**: At least `48px` tall, `body-lg` medium text, highlighted in `#F1F5F9`. In a group of choices, the chosen item's text and the check mark on its left are `#0D5F4D`. A `1px` `#CBD5E1` line separates groups, and a group label uses `body-md` semibold `#334155` text.
- **List Menu** (Lists): The list's heading opens the menu. It is a full-width box at least `64px` tall, styled like the [tinted bar](#collapsible-groups--sheets), with a `body-md` caption over the list name in `headline-xl-mobile` (`headline-xl` from 768px) bold, and a chevron that turns over while the menu is open. The menu lists the group's lists and ends with New list.

### Alerts & Callouts
- **Form Alert** (`src/components/form-alert.tsx`): A message about the whole form, such as a failed save, at the top of the form: `#FEF2F2` surface, `1.5px` `#FCA5A5` border, `#991B1B` `body-md` text after a warning triangle, `12px` radius, `16px` padding. Screen readers announce it when it appears. Field errors stay under their field ([Input Fields & Selectors](#input-fields--selectors)).
- **Information Callout**: Text that explains and never changes, on `#EFF6FF` with `#1E3A8A` text after an info icon, `12px` radius, `16px` padding. One last step and Profile show one under the WhatsApp number in `body-md`, and Welcome one in `body-lg` when sign-in is unavailable.
- **Saved Confirmation** (Profile): Once the WhatsApp number is saved, a check icon and the saved message appear beside the Save button in `#065F46`, in a region screen readers announce.

### Item Page
The item page (`src/components/lists/item-page.tsx`) stacks section cards: white, `1.5px` `#CBD5E1` border, `16px` radius, `20px` padding, `12px` between their parts, and the Level 1 shadow. Each is headed by a `24px` icon and a `body-xl` semibold heading.
- **Summary Card** (`src/components/lists/item-summary.tsx`): the status chip, the item's name as the page's heading in `headline-xl-mobile` (`headline-xl` from 768px), then "Para {persona}" in `body-lg` `#334155` after a person icon, and the quantity tag.
- **Shipped Block** (`src/components/lists/shipping-block.tsx`): a section card with a `#6EE7B7` border, headed "Enviado" with a truck icon in `#065F46`. A `#F1F5F9` tile (`8px` radius, `12px 16px` padding) holds the ship date and service in `body-lg` semibold, the agency in `#334155`, and the destination after a map-pin icon. "Mismo envío: N artículos más" is a `#0D5F4D` semibold disclosure at least `48px` tall whose chevron turns down when open; it opens in place to the other items as underlined `body-lg` links, each at least `48px` tall.
- **Por qué no se pudo comprar**: a section card on the unavailable surface `#FEF2F2` with a `#FCA5A5` border, its heading and warning triangle in `#991B1B`, and the buyer's text in `body-lg`. **Nota del comprador** is a plain section card with a message icon.
- **Notas del artículo**: a sticky-note icon, then the notes as typed in `body-lg` on a `#EFF6FF` tile with `8px` radius and `16px` padding.
- **Detalles de {persona}**: the heading follows a `40px` `#EFF6FF` circle with a `#1E3A8A` person icon. Each detail is a `#F1F5F9` tile (`8px` radius, `12px 16px` padding) with its name in `body-md` `#334155` over its value in `body-lg` semibold; tiles sit in a grid with `8px` gaps, two to a row while each is at least `128px` wide. The person's notes follow on a `#F1F5F9` tile.
- **Abrir en la tienda**: a full-width secondary button, its store icon and text on the left and an external-link icon on the right.
- **Historial** (`src/components/lists/item-timeline.tsx`): the last section card, headed by a history icon. Entries run oldest first on a `2px` `#CBD5E1` line joining `32px` circle markers with a `1.5px` border in each status's colors and its `16px` icon; the "Agregado" marker is `#F1F5F9` with a `#CBD5E1` border and a plus icon in `#334155`. Each marker is decorative: beside it, what happened in `body-lg` semibold over "{nombre} · {fecha}" in `body-md` `#334155`, with "Tú" for the user.

### Person Page
The person page's form (`src/components/people/person-form.tsx`) is a column of cards (`16px` radius, `16px` padding, Level 1 shadow) for the name, the details, and the notes, ending with a full-width primary **Guardar** button `56px` tall.
- **Detalles**: a `headline-md` bold legend after a `24px` ruler icon in `#0D5F4D`. Each detail is a `#F1F5F9` tile (`8px` radius, `12px` padding) with the **Detalle** and **Valor** fields side by side, each with its own label, the value's column slightly wider, and a destructive **Eliminar** button at the tile's bottom right, named with the detail for screen readers.
- **Agregar detalle**: a full-width secondary button `52px` tall with a circle-plus icon. At the limit it is disabled and a `body-md` `#334155` line under it gives the maximum.
- **Notas**: the label follows a `20px` notebook icon in `#0D5F4D`.

### Group Screen
- **Group Header** (`src/components/group/group-header.tsx`): a `#F1F5F9` panel with `16px` radius, `20px` padding, and no border. The group's name in `headline-xl-mobile` (`headline-xl` from 768px) after a `28px` people icon in `#0D5F4D`, then "Espacio compartido de compras familiares · A cargo de {nombre}" in `body-lg` `#334155`.
- **Section Heading** (`src/components/group/section-heading.tsx`): `headline-md` bold after a `32px` `#F1F5F9` tile with `8px` radius and a `20px` `#0D5F4D` icon. Used by **Miembros**, **Compradores**, and **Direcciones de entrega**.
- **Invite Rows** (`src/components/group/invite-sheet.tsx`): a card (`16px` radius, `16px` padding, `20px` from 640px) holds **Invitar a un miembro** and **Invitar a un comprador** as full-width buttons `56px` tall, with left-aligned text between a `36px` icon circle and a trailing arrow. The member row is secondary, with a user-plus icon in `#0D5F4D` on `#F1F5F9`; the buyer row is primary, with a shopping-bag icon on white at 15% opacity.
- **Pending Invitations** (`src/components/group/pending-invitations.tsx`): below a `1px` `#CBD5E1` line, "Invitaciones pendientes (N)" in `label-lg` `#334155`. Each invitation is a `#F1F5F9` row (`12px` radius, `16px` padding) with a `40px` white circle holding a send icon in `#0D5F4D`, the name in `label-lg`, an expiry chip, the role in `body-md` `#334155`, and a destructive **Cancelar invitación** button with an X-circle icon, beside the text from 640px and under it below.
- **Expiry Chip**: "Expira en N días" in `body-md` with a clock icon, `#FFF7ED` surface, `#9A3412` text, `rounded-full`, `12px` horizontal padding.
- **Invite Sheet**: the first step has the "¿A quién invitas? (opcional)" field and a primary **Crear enlace** button. The next step puts a `40px` `#ECFDF5` circle with a `#0D5F4D` link icon beside the title, then the read-only "Enlace de invitación" field, which selects its text on focus, the WhatsApp **Compartir por WhatsApp** button, a secondary **Copiar enlace** button that reads "Enlace copiado" with a check icon once copied, and the expiry on a `#FFF7ED` note with `#9A3412` text, a clock icon, `12px` radius, and `12px 16px` padding.
- **People Card** (`src/components/group/people-section.tsx`): one card with the members and buyers sections `24px` apart. Each person is a white row with a `1.5px` `#CBD5E1` border, `12px` radius, and `16px` padding: their initials in a `44px` `#0D5F4D` circle (`headline-md` bold, white), the name in `label-lg`, and, for a buyer, the WhatsApp number in `body-md` `#334155` after a phone icon in `#15803D`. The owner has a "Propietario" tag: `#ECFDF5` surface, `#065F46` `body-md` semibold text, a star icon, `rounded-full`. With no buyers, the section shows the empty state on `#F1F5F9` with a `2px` dashed border and no shadow, with **Invitar a un comprador**.
- **Delivery Addresses** (`src/components/group/delivery-addresses.tsx`): a card with the section heading and a primary **+ Agregar dirección** button with a map-pin-plus icon. Each address is a card (`12px` radius, `1.5px` `#CBD5E1` border, `16px` padding): its label in `headline-md` bold, the receiver in `body-md` semibold `#1E3A8A` after a person icon, and the phone, address, and country, each after a `16px` icon, on a `#F1F5F9` tile with `8px` radius and `12px` padding. Its actions sit at the bottom right: **Editar** (secondary) and **Eliminar** (destructive), with **Hacer predeterminada** in the link style at the left. The default address has a `#0D5F4D` border at 30% opacity on `#ECFDF5` at 40%, a "Predeterminada" tag (`#ECFDF5`, `#065F46` semibold, badge-check icon, `rounded-full`), the receiver in `#0D5F4D`, and its details on white with a `1px` `#CBD5E1` border. With no addresses, the section shows the dashed empty state.

### Invitation Card
The Invitation screen (`src/app/(public)/invitations/[code]/invitation-screen.tsx`) is a column up to `640px` wide, centered on the canvas both ways, holding one card (`16px` radius, `20px` padding, `24px` from 768px, `16px` between its parts).
- **Inviter**: their initials in a `48px` `#0D5F4D` circle (`label-lg`, white), then "{nombre} te invita" in `headline-md` bold as the page's heading.
- **Group Tile**: a `#EFF6FF` tile (`16px` radius, `16px` padding) with "Grupo al que te unes" in `body-md` semibold `#334155`, then a `48px` `#0D5F4D` square with `16px` radius and a white people icon, and the group's name in `headline-md` bold.
- **Role Callout**: a `#F1F5F9` tile (`16px` radius, `16px` padding) with "Te invitan como" in `label-lg` and the role as a `#0D5F4D` pill with white `label-lg` text and a people (**Miembro**) or cart (**Comprador**) icon, then what the role does in `body-lg` `#334155`.
- **Actions**: full-width **Aceptar** (primary, with a trailing arrow) over **Rechazar** (secondary), `12px` apart. Signed out, a `body-lg` `#334155` line and the sign-in buttons take their place.
- **Message Card**: an invitation no longer valid or a user already in the group gets a centered card with a `64px` circle (`#FEF2F2` with a `#991B1B` broken-link icon, or `#ECFDF5` with a `#065F46` user-check icon), the message in `headline-lg` bold, and a full-width primary **Ir al inicio** button.

### To Buy
- **Person Group Header** (`src/components/buyer/to-buy-section.tsx`): the person's initial in a `36px` `#EFF6FF` circle (`body-xl` bold, `#1E3A8A`), then their name in `headline-md` bold. Items for no one are headed "Sin persona" after a house icon in a `#F1F5F9` circle in `#334155`. The cards follow `12px` apart.
- **To-Buy Card** (`src/components/buyer/to-buy-card.tsx`): white, `1.5px` `#CBD5E1` border, `12px` radius, `16px` padding, Level 1 shadow. The item's name in `headline-md` semibold is a link to the item page, underlined on hover, with the quantity tag at the right; "{lista} · {grupo}" in `body-md` `#334155`; and a full-width primary **Yo lo compro** button with a cart icon.

### My Purchases & Mark as Shipped
- **Purchase Card** (`src/components/buyer/purchase-card.tsx`): the item card's parts (status circle, name in `headline-md` semibold, status chip, quantity tag), with "Para {persona}" in `#0D5F4D` medium after the person's initial in a `28px` `#EFF6FF` circle, and the group's name in `#334155` after a people icon. Sections are headed in `headline-md` bold ("Reservados (N)", "Comprados · {grupo} (N)").
- **Selectable Rows**: where the user can ship, each purchased row starts with its checkbox in a `48px` square that toggles it. A selected row takes a `2px` `#0D5F4D` border. The section ends with a full-width primary **Enviar N seleccionados** button with a truck icon, disabled until a row is selected.
- **Mark as Shipped Sheet** (`src/components/buyer/ship-sheet.tsx`): the title "Marcar como enviado (N artículos)" follows a `40px` `#ECFDF5` circle with a `#065F46` truck icon. Under **Enviar a**, the chosen address sits on a `#EFF6FF` box (`8px` radius, `16px` padding, `body-md`): the receiver in `body-lg` semibold, the phone after a `#1E3A8A` icon, then the address and country across the full width, with a secondary **Copiar** button at the top right that reads "Copiado" with a check icon once copied. With no address, an information callout and **Escribir por WhatsApp** take its place.
- **Service Tiles**: **Servicio** is a `label-lg` legend over one tile per service (**Marítimo** with a ship icon, **Aéreo** with a plane icon), `12px` apart: at least `56px` tall, `8px` radius, `2px` `#64748B` border, white, `16px` horizontal padding, a `24px` radio, a `20px` icon, and the name in `body-lg` semibold. The whole tile is the radio's label and turns `#F1F5F9` on hover. The chosen tile fills with `#0D5F4D` (hover `#094437`) in white text, and its radio shows a `#0D5F4D` dot inside a white ring. With an error, the tiles' borders turn `#991B1B`.

### Logo
The ComproParaTi logo is a white "C" around a white dot, with a `#34D399` dot beside it, on a `#0D5F4D` tile whose corners round at 20% of its size. Welcome opens with it at `96px`, One last step at `80px`, and the About page, the Privacy Policy, and the Terms of Service at `40px` in their header, each with the Level 1 shadow. It is decorative there, since a heading next to it names the product.

- **Master files**: [design/brand/logo-inverse.svg](design/brand/logo-inverse.svg) is the mark the app uses, and [design/brand/logo.svg](design/brand/logo.svg), a green mark on a `#F8FAFC` tile, is kept as a master only: on white, its tile disappears.
- **Icons**: the browser icon, `src/app/icon.svg`, is a copy of `logo-inverse.svg`. The home-screen icon, `src/app/apple-icon.png` (`180px`), and the logo uploaded to Google's sign-in screen, [design/brand/google-oauth-logo.png](design/brand/google-oauth-logo.png) (`120px`), draw `logo-inverse.svg` edge to edge, square and opaque, since iOS and Google round the image themselves. They are rendered from the SVG; when the logo changes, render them again at the same sizes.

### Legal Page
The Privacy Policy and the Terms of Service share one layout on the canvas, at most `720px` wide:

- **Header**: the public header, which the [About Page](#about-page) shares: the `40px` logo and the product name in `headline-md`, together a link to the app's start, and, for a person who isn't signed in, the compact language selector at the right.
- **Title**: `headline-xl` (`headline-xl-mobile` on phones), then "Vigente desde el {fecha}" in `body-md` `#334155`.
- **Document**: one card (see [Cards & List Rows](#cards--list-rows)) holding the sections: `headline-md` headings with `24px` above them, `body-lg` paragraphs and bulleted lists, and lines at most `70ch` long. Links use the `Button` `link` style, inline, under the exception for [links in running text](#touch-and-interaction-targets).

### About Page
The About page describes the app to people who aren't signed in, and is the home page given to Google. It uses the Legal Page's canvas, width, and header:

- **Title**: `headline-xl` (`headline-xl-mobile` on phones), then the lead paragraph in `body-lg` `#334155`.
- **How it works**: a `headline-md` heading, then the four steps as an ordered list. Each step has a `40px` `primary` circle with its number in white `label-lg`, the step's name in `headline-md`, and one sentence in `body-lg`.
- **Free, and not a store** and **Your Google account**: one card each (see [Cards & List Rows](#cards--list-rows)), with a `headline-md` heading and a `body-lg` paragraph.
- **Who can use it**: a `headline-md` heading, one sentence, and the primary "Get started" button, full width on phones and fitted to its text from `768px`.
- **Footer**: the links to the Privacy Policy and the Terms of Service in the `Button` `link` style, and the contact line in `body-md` with the address as a link.

Lines are at most `70ch` long. The page shows no users, figures, prices, partners, or pictures of the product ([Content Constraints](#content-constraints)).

### Screen States
The shared states from [UX §2.7](docs/02-UX-DESIGN.md#27-empty-states-loading-and-errors), in `src/components/screen-states.tsx`, and the loading skeleton.
- **Empty State**: A centered card (`16px` radius, `32px` padding above and below, `20px` at the sides) with the icon in a `56px` `#ECFDF5` circle, guidance in `body-xl`, and an optional action button. From 1024px, the item side of Lists shows it as a slot for the item page instead: a `2px` dashed border on the canvas color, no shadow, and `28rem` tall, or the screen's height less `8rem` when that is shorter.
- **Not Available**: The same answer for an address that doesn't exist and one the user can't see (BR-13), with no card: a `48px` slashed-circle icon in `#334155`, the message as a `headline-lg` heading, and a primary button to the user's main screen.
- **No Group Notice**: Shown above every screen to a user with no active membership (BR-11, FR-08): a `#EFF6FF` box with a `1.5px` border in `#1E3A8A` at 30% opacity, `16px` radius, `16px` padding, a `24px` people icon, a `body-xl` semibold line, and a `body-lg` line.
- **Loading Skeleton** (`src/components/ui/skeleton.tsx`): `#F1F5F9` blocks, with a `12px` radius unless a shape needs another, in the shapes of the content they stand in for, so nothing moves when it loads. They pulse only when the user hasn't asked for less motion and are hidden from screen readers. On Lists they mirror the list menu, the quick-add card, two filter rows, and three item cards, and the screen tells screen readers it is loading.

## Using the Stitch Screens

The folders in [design/stitch/](design/stitch/) are screens exported from Google Stitch. They show the look and layout of each screen and the components in use. They are a **visual reference only**:

- Do not copy their HTML or scripts. They load Tailwind, fonts, and icons from CDNs, hotlink placeholder photos, and contain demo controls ("Estado simulado", "Simular vacío"). Rebuild each screen with shadcn/ui components and these tokens.
- Their embedded Tailwind configuration uses outdated color and radius values; the front matter of this document is the only source of tokens.
- Their text is a draft. Use the translation files and [UX §2.10](docs/02-UX-DESIGN.md#210-spanish-interface-strings).
- Behavior, fields, and states follow [UX §2.4](docs/02-UX-DESIGN.md#24-key-screens) to [§2.7](docs/02-UX-DESIGN.md#27-empty-states-loading-and-errors) and the PRD. When a screen shows something they don't define, leave it out.

| # | Screen ([UX §2.3](docs/02-UX-DESIGN.md#23-screens)) | Folder | Differences to ignore |
|---|---|---|---|
| 1 | Welcome | `01-welcome` | The script's text still includes a terms sentence and a help line; neither is shown. Welcome has the logo in place of the shopping-bag tile ([Logo](#logo)), and, below the card, its own sentence on what the app does and the links to the About page, the Privacy Policy, and the Terms of Service ([UX §2.3](docs/02-UX-DESIGN.md#23-screens)). |
| 2 | One last step | `02-one-last-step` | "Verificada" badge, back arrow, the promise of WhatsApp notices, and the "Al continuar, crearemos tu primer grupo…" notice. The unchecked checkbox must look empty. One last step has the logo in place of the shopping-bag tile ([Logo](#logo)), and the line of legal links under the checkbox ([UX §2.3](docs/02-UX-DESIGN.md#23-screens)). |
| 3 | Invitation | `03-invitation` | None. The tabs show the states: active, signed out, already a member, and no longer valid. |
| 4 | Lists | `04-lists` | The header button reads "Avisar al comprador". |
| 5 | Add or edit item | `05-item-form` | Price, stock, and "Datos autocompletados" in the link preview (BR-21 shows image, title, and store only); the banner at the top; the notification box; the WhatsApp link. Labels and the Save button follow UX §2.4. |
| 6 | Item page | `06-item-page` | The "Estado simulado" switcher shows the variants for each status and role. "Mismo envío" is a link; the app expands it in place to the other items in the shipment ([UX §2.4](docs/02-UX-DESIGN.md#24-key-screens)). |
| 7 | People (list) | `07-person-list` | None. |
| 7 | People (person page) | `07-person-detail` | The notes limit is 1,000 characters, not 300 (BR-32). The "Sugerencias rápidas" chips: a new person starts with two suggested rows, Ropa and Calzado, with empty values (UX §2.4). The rule ID shown in the delete section. |
| 8 | Group | `08-group` | The "Propietaria" tag overflows its row. The milestone 2 controls: **Editar** on the group name and its dialog, **Hacer propietario**, **Quitar** on members and buyers, and "Ajustes avanzados del grupo" with **Transferir propiedad del grupo** and its dialog. The invite sheet has no invitee name field; add it as UX §2.4 describes. The subtitle's text follows UX §2.10. The toast sits at the top, on a dark surface, with a small close button and the generic text "Operación realizada con éxito"; follow [Toast](#toast), with each action's own message. |
| 8 | Group: address form | `08-group` (sheet `addAddressModal`) | **+ Agregar dirección** opens it to add an address, and **Editar** to edit one. Ignore the "Establecer como dirección predeterminada" checkbox (the default changes only from the card, UX §2.4), the plain phone input (the app uses `PhoneField`), the five-country list (UX §2.4 offers every country), and the draft labels and placeholders. |
| 9 | To buy | `09-to-buy` | The relationship tag ("Hijo"). |
| 10 | My purchases | `10-my-purchases` | The relationship in "(Nieto)"; quantities with units ("1 par", "1 frasco"). The single "Enviar 2 seleccionados" button at the bottom: each group's purchased section ends with its own button ([UX §2.4](docs/02-UX-DESIGN.md#24-key-screens)). |
| 11 | Mark as shipped | `11-mark-as-shipped` | The screenshot renders in a fallback serif font. |
| 12 | Profile | `12-profile` | The "img" placeholder and the "Conectada" badge in the header; the group row is truncated. |

Screens and states with no Stitch design, such as the "No lo pude comprar" sheet, and the empty, loading, and error states, are built from UX §2.4 and §2.7 with these components.

[design/screens.md](design/screens.md) maps each screen and state to its route, components, Stitch folder, and design ticket, and says how far the built screen is from its Stitch screen.
