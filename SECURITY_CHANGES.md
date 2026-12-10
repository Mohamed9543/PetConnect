# Security changes

## Phone numbers were public (fixed on `redesign`, not yet deployed)

`GET /api/reports`, `/reports/lost`, `/reports/found`, `/reports/:id`, `/reports/:id/matches`,
`GET /api/animals/:id` and the assistant returned phone numbers to anyone, without login.

### New rules
| Field | Who receives it |
|---|---|
| Report `contact` | The report's author and admins |
| Account `user.phone` / `owner.phone` | Nobody through these routes (own profile and admin user routes are unchanged) |

### Breaking API changes
- `contact` is absent from report responses unless you are the author or an admin.
- `user.phone` is gone from report responses; `owner.phone` is gone from `GET /api/animals/:id`.
- Report `GET` routes now read an optional token. Authors now get their exact coordinates, as the code always intended.

The mobile app and the `admin/` web app do not read these fields. People contact each other through in-app messages.
Phone numbers that users type into a description are still public.

### Deploying
The server on Render stays exposed until this commit reaches the branch Render deploys:
`git cherry-pick <commit>` onto `main`, then push.

Tests: `npm test` in `backend/` (needs a local MongoDB).

## Still open (not fixed)
**Live chat messages can be read by others.** `backend/src/sockets/chatSocket.js` lets any client
`join` any user's room without a token. User ids appear in public animal listings, so anyone could
receive another person's incoming messages as they arrive. Fix: verify the JWT on socket connection
and join only that user's room (the app must send the token).
