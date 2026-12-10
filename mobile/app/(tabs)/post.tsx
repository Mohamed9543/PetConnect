// Named "post", not "publish": a tab file called publish.tsx also answers to
// "/publish" and hides the real chooser screen.
// This tab is never actually navigated to: its Tabs.Screen in (tabs)/_layout.tsx
// cancels the press and opens the "/publish" modal instead. An
// earlier version rendered <Redirect href="/publish" /> here, which caused
// an infinite navigation loop (this tab regains focus after the modal
// closes, redirecting again, refocusing, ...). Keep this a plain no-op.
export default function PostTabButton() {
  return null;
}
