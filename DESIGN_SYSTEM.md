# PetConnect design system: Midnight Forest (proposal)

## Direction
Editorial, warm and calm. Photography leads. The reference images guide layout (large animal portraits, attribute tiles, a floating primary action); colour follows the written brief, so orange is dropped.

## Colour

| Token | Light | Dark |
|---|---|---|
| background | #F5F5EF | #101815 |
| surface | #FFFFFF | #19231E |
| surfaceAlt | #EBEEE7 | #233129 |
| text | #172321 | #F5F5EF |
| textSecondary | #5C6960 | #B0BDB3 |
| border | #DCE2DA | #34463A |
| primary | #234B3B | #3E8064 |
| onPrimary | #FFFFFF | #FFFFFF |
| highlight (lime) | #D8F36A, with #172321 text | same |
| accent (coral) | #F28C78, with #172321 text | same |
| sage / sand | #B8CDBB / #E9DFC9, decorative fills | darkened |

Status colours for **text** on light backgrounds: success #2F7350, warning #855D12, error #B4423F, info #3D63AB. The brief's brighter values stay for fills and icons.

### Changes to the brief, for contrast
| Pair | Ratio | Change |
|---|---|---|
| #69766D on background | 4.35 | Use #5C6960 |
| Brief's status colours as text | 1.7 to 3.1 | Darker text values above |
| White on lime / coral | 1.24 / 2.39 | Always dark text |
| Emerald on dark background | 3.85 | Not for small text in dark mode |
| Light borders | 1.32 | Decorative only; inputs get a stronger border |

Lime appears at most once per screen.

## Type
- Display: Plus Jakarta Sans 700/800. Body: Inter 400/500/600.
- Arabic and Darija: IBM Plex Sans Arabic (the two fonts above have no Arabic letters).
- Scale: 32 display, 24 h1, 20 h2, 17 h3, 15 body, 13 small, 12 caption.
- Needs three `@expo-google-fonts` packages.

## Shape and space
- Spacing: 4, 8, 12, 16, 24, 32, 48.
- Radius: 8 inputs, 14 buttons, 20 cards, 28 hero images and sheets.
- Borders before shadows; one soft shadow for floating elements.
- Image ratios: 4:5 portrait, 16:10 wide.

## Components
Button (primary, highlight, outline, ghost, danger), Input, SearchBar, FilterChip, AnimalCard (portrait, row), ReportCard (lost, found, match), StatusBadge, AttributeTile, ScreenHeader, SectionHeader, BottomSheet, StepProgress, Avatar, EmptyState, ErrorState, Skeleton, StatTile, DataRow.

Icons: Ionicons only, already installed. No emoji as icons.

## Layout
- Under 600: one or two columns, bottom tabs.
- 600 to 1023: three columns, content capped.
- 1024 and up: side navigation, content max 1200.
- Use start/end spacing everywhere for RTL.

## Motion
Press scale 0.97 (120 ms), favourite pop, image fade, sheet spring, tab indicator. Reanimated only (installed). Honour reduced motion.
