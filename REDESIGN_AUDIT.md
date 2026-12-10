# PetConnect redesign audit (Phase 1)

Based on reading the code. The app was not run for this audit, so visual problems are inferred and need checking on screen.

## Architecture

| Part | Stack |
|---|---|
| App | Expo SDK 52, React Native 0.76, Expo Router, NativeWind 4, Zustand, TypeScript |
| Web | The same app through react-native-web; maps use Leaflet |
| Server | Node, Express, MongoDB (Atlas), Socket.IO, Cloudinary |
| Languages | fr, en, ar (RTL), ary (RTL) |

shadcn/ui does not apply: this is not a DOM/Radix project.

## Screens

| Area | Routes |
|---|---|
| Entry | index, onboarding |
| Auth | login, register, forgot-password, verify-otp, reset-password |
| Tabs | home, animals, publish (action), chat, profile |
| Animals | animal/[id], animal/edit/[id] |
| Reports | publish, report/lost, report/found, report/adopt, report/[id], report/matches/[id] |
| Social | chat/[id], notifications, assistant |
| Mine | my-listings, my-reports, my-adoptions, favorites |
| Settings | edit-profile, organization-profile, notification-preferences, blocked-users, appearance, language, help |
| Admin | dashboard, users, users/[id], animals, reports, flags |

## What is already good
- Colours are mostly tokenised: only 14 hex values sit outside `theme.ts`.
- Shared Button, Input, Card, Badge, Avatar, Skeleton, EmptyState, Toast and ActionSheet exist.
- Light, dark and system themes work through CSS variables.
- Most data screens use skeletons.

## Problems the redesign must address

| Problem | Evidence |
|---|---|
| Two palette sources that can drift | `src/constants/theme.ts` and `global.css` |
| Emoji used as icons and picture substitutes | In 25 screen files plus `AnimalCard` |
| No real type system | Only the icon font is loaded; sizes are written inline (`text-[15px]`) |
| Left/right styles instead of start/end | About 67 uses; risk for Arabic layouts |
| Phone-only layout | Cards are 47% wide and buttons stretch across desktop screens |
| Few screen-reader labels | 18 `accessibilityLabel` uses |
| No reduced-motion handling | None found |
| No photography assets | Only app icons and leftover React logos |
| No automated tests | Jest is configured, there are no test files |
| One type error | `src/components/ui/Input.tsx:75` (`outlineStyle`) |
| Outdated README | Lists the admin area and push setup as missing |

## Findings outside visual design (not changed)
1. **Phone numbers are public.** `GET /api/reports` and `/api/reports/:id` need no login and return the reporter's `phone` and the report `contact`. Decide whether to require login.
2. **Publish tab is probably invisible.** `app/(tabs)/_layout.tsx` sets `href: null` on it, which hides a tab in Expo Router. Confirm on screen.
3. **Nearby alerts are never sent**, although the preference exists.
4. **Photo recognition returns 501** (not built).
5. **`RECORD_AUDIO` permission** is declared in `app.json`; no audio feature was found.
6. Push registration is wired (`app/_layout.tsx`); delivery on a real phone is untested.

## Asked for in the brief, but with no backend

| Request | Today | Proposal |
|---|---|---|
| Rescue action | No such feature | Leave out |
| Association dashboard, team | Only an organisation profile | Build a dashboard from existing listings, requests and reports; no team |
| Verification requests | Admin toggles "verified" | Filter of unverified associations |
| Community highlights, care articles | No content | Leave out until there is content |
| Online indicators, chat images | Messages are text only | Leave out |
| Health information | Only `vaccinated` | Show that only |

From the reference images, **prices, delivery, shelter visit booking, weight, compatibility percentage and CSV export** have no data or feature behind them. Showing them would mean fake data, which the brief forbids.
