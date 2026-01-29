# Nubank App Clone - Design Guidelines

## Design Approach
**Reference-Based Approach**: Exact pixel-perfect recreation of Nubank's mobile app interface as shown in provided screenshots. This is a high-fidelity prototype for Kevel ad server integration demo.

## Core Design Principles
1. **Mobile-First**: Optimized for mobile viewport (375x812px)
2. **Brand Fidelity**: Match Nubank's signature purple (#820AD1) and visual identity exactly
3. **Portuguese Language**: All UI text in Brazilian Portuguese as shown in screenshots
4. **Component Accuracy**: Replicate existing UI patterns, spacing, and interactions precisely

## Colors & Visual Treatment
- **Primary Purple**: #820AD1 (Nubank signature color)
- **Purple Gradient**: Darker purple at top transitioning to lighter purple (header backgrounds)
- **White**: Primary background for content cards and sections
- **Light Gray**: #F5F5F5 for subtle backgrounds
- **Text Colors**: Dark gray/black for primary text, white for text on purple backgrounds
- **Accent Green**: For positive numbers/cashback indicators
- **Shadow**: Subtle shadows on white cards for depth (shadow-sm)

## Typography
- **Primary Font**: System font stack (SF Pro, Roboto, Segoe UI)
- **Hierarchy**:
  - Account balance: Bold, large (text-3xl)
  - Section headers: Semi-bold, medium (text-lg)
  - Body text: Regular, base size (text-base)
  - Captions/metadata: Regular, small (text-sm)
  - Installment text: Light gray, small (text-xs)

## Layout & Spacing
- **Container**: Full-width mobile layout, no max-width constraints
- **Spacing Units**: Use Tailwind units of 2, 4, 6, and 8 (p-2, p-4, p-6, p-8, etc.)
- **Section Padding**: py-4 to py-6 for vertical sections
- **Card Spacing**: gap-4 between cards, p-4 internal padding
- **Safe Areas**: Account for mobile notch/bottom navigation

## Component Library

### Home Page Components
1. **Purple Header Section**
   - Gradient background (purple darker to lighter)
   - Eye icon (top-left), profile icon (top-right)
   - Account balance display with "Conta" label
   - Right arrow navigation indicator

2. **Notification Card**
   - White rounded card with shadow
   - Icon, title text, action arrow
   - "Confirme seu telefone" message styling

3. **Quick Action Buttons**
   - Circular white buttons on purple background
   - Icon + label below
   - Purple badge overlays showing values (R$100, 115% CDI)
   - Horizontal scroll with gap-4

4. **Credit Card Section**
   - White card background
   - "Cartão de crédito" header
   - Balance display with smaller gray text
   - Icon row (barcode, adjust limit, pay, block)

### Shopping Page Components
1. **Search Header**
   - Purple background matching home
   - Search input: "Busque no Shopping do Nu"
   - Cart icon (top-right) with badge

2. **Category Icons Row**
   - Purple background
   - Horizontal scroll: Pedidos, Cupons, Lojas, Gift Cards
   - White icons with labels

3. **Product Cards**
   - White rounded cards with shadow
   - Product image (square aspect ratio)
   - Price in large bold text (R$)
   - "Com limite adicional" badge/text
   - Installment info in gray text
   - Grid layout: 2 columns (gap-4)

4. **Promotions Section**
   - "Promoções da semana" header
   - Horizontal scroll cards
   - Promotional imagery with cashback percentages

5. **Cashback Brands**
   - "Cashback em compras com NuPay" section
   - Circular brand logos
   - Percentage badges (green)
   - Horizontal scroll layout

### Bottom Navigation
- Fixed bottom bar
- 5 icons evenly spaced
- Active state indicator (purple)
- Icons: Home, Credit Card, Shopping, Rewards, Menu

## Images
**Product Images**: Use placeholder images for product cards (square format, 1:1 ratio, ~150x150px minimum)
**Brand Logos**: Circular brand logos for cashback section (circular crop, ~60x60px)
**Promotional Banners**: Landscape format for promotion cards (16:9 ratio)

No large hero images - maintain compact mobile app interface throughout.

## Accessibility
- Minimum touch target: 44x44px for all buttons
- Sufficient color contrast on purple backgrounds (white text)
- Semantic HTML for screen readers
- Focus states for keyboard navigation

## Responsive Behavior
Primary target: Mobile (375px width)
If viewed on larger screens: Center container with max-width of 430px to maintain mobile app aesthetic

## Key Visual Details
- Rounded corners on all cards (rounded-lg to rounded-xl)
- Consistent shadow depth on white cards
- Purple badge overlays use semi-transparent backgrounds
- Horizontal scroll indicators for multi-item rows
- Bottom safe area padding for home button/gesture area