# PetConnect redesign roadmap

Each phase ends with: type check, a run on web and an Android phone, screenshots in light, dark and Arabic, then a commit.

| Phase | Work | Screens |
|---|---|---|
| 0 | Commit current changes, create a `redesign` branch, get a test database with data, confirm login works | none |
| 1 | Audit and proposal (done, awaiting approval) | none |
| 2 | Approve direction with one sample screen (Home) | Home |
| 3 | Tokens in one place, fonts, shared components, RTL spacing, tests for components | none |
| 4 | Core screens | splash, onboarding, auth (5), home, explore, animal details, publish and the three forms, edit listing |
| 5 | Secondary screens | report details and matches, map (native and web), messages, notifications, assistant, profile, my lists, favourites, settings, help, association view, admin (6) |
| 6 | Motion, tablet and desktop layouts, accessibility, empty and error states | all |
| 7 | Full journey tests and fixes | all |

## Risks

| Risk | Mitigation |
|---|---|
| Hosted server was failing, database is nearly empty | Fix Render and add test data before Phase 2 |
| NativeWind on web has already caused swallowed clicks | Keep the current Pressable pattern, test every button |
| Past blank screens at startup on Android | Test font loading on the real phone early, with a timeout |
| RTL needs an app restart to flip | Test Arabic in every phase |
| No tests to catch regressions | Journey checklist per phase |
| Scope: about 45 screens | One commit per screen group |
| No licensed photography | You supply photos or approve a free-licence source |

Expo SDK 52 documentation must be read before writing code (`mobile/AGENTS.md`).

## Decisions needed before Phase 2
1. Palette: Midnight Forest as written (recommended), or the cream and orange look of the images?
2. Features with no backend: leave them out (recommended), or add backend work as a separate project?
3. Photography: your own photos, or free-licence stock for onboarding and splash?

## Status
- Phase 0: done (`redesign` branch).
- Security: public phone numbers fixed, see `SECURITY_CHANGES.md`.
- Phase 2 (Home sample): built, awaiting approval. Verified on web only.
- Publish tab was hidden and its address clashed with the chooser screen: fixed.
