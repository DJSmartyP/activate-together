---
name: Activate Together
colors:
  background: "#0c0b15"
  surface: "#171523"
  foreground: "#fff1d5"
  primary: "#7545ff"
  smarty: "#ff656d"
  micki: "#26dbc8"
  shared: "#ffd35b"
  success: "#35e58b"
typography:
  heading:
    fontFamily: Tektur
    fontWeight: 900
  body-md:
    fontFamily: system-ui
rounded:
  sm: 9px
  md: 15px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
---

# Visual direction
A personal arcade club: energetic comic sticker artwork, warm cream ink outlines, red and turquoise player identity, neon room equipment, compact readable score panels. Prioritise the next playable level, not decorative dashboard noise. Retain the exact selected individual avatars and match all new illustration styles to them.

## Components and interaction
Use compact dynamic score panels, tactile filter buttons, visually recognisable room pickers, functional tab navigation and status counts. Make the levels left view quick to scan. Animation should indicate state or feedback; respect reduced motion and avoid flashing, artificial celebratory claims or distracting loops.

## Data and copy
Read-only Activate Scores API; counts derived from live cooperative records excluding Trivial, badges use current catalogue and existing guide hints, competitive shown separately. Prioritise lowest unfinished levels regardless of individual or shared. Keep 50% and 100% milestones. Only functional labels and necessary data states; don't infer unavailable progress or add marketing copy.

## Accessibility
Test 320, 375, 390 and landscape, desktop. Strong contrast and visible focus, 44px interactive targets, textual same-state cues in addition to colour. Avoid full-page horizontal overflow.

## Artwork
Original approved portraits unchanged. Arcade room stickers illustrate actual equipment after reviewing official Activate room descriptions: https://playactivate.co.uk/rooms and https://playactivate.co.uk/location/watford. Never use generic joystick, plumbing or radar art as substitutes for Control, Pipes or Scan. Room art is fan-made, not official marks. No raw personal photos or snapshots in public repo.

## Watford artwork and data cache
Control: one big pixel display with five podiums. Hide: one centre column and four wall eyes. Press: room-scale wall of concentric button rings. Scan: touchscreen spot-the-difference landscape. Strike: asteroid and numbered target screens with thrown ball. User-confirmed details override general room descriptions. Use the last successful browser cache on reopen, and fetch only on first visit to an uncached location or explicit Sync. No timer/visibility polling.

## Venue standings
Show real venue position separately from player rank. Use existing read-only leaderboard endpoint once per initial venue load or explicit Sync; retain it with the score cache. Top 50 in server order, with both recognised player handles highlighted. No fake positions or extra polling.

## Individual progress
Individual level filters include shared gaps but show only the selected player colour and label. Shared shows both. Badge audience and Left/Earned/All status are independently selectable; individual badge cards show only that person.

## v9 cabinet, reliability and polish
Use the arcade score cabinet with full portraits always visible, scoped metrics, keyboard-accessible room chooser and aligned level grid. Remember view/filter/range for this device. Explicit Sync is the only refresh of a previously visited venue; retain per-source failure state, last-good counts and honest unknowns. Milestone buttons and lowest-verified-level recommendations are cache-derived; badge opportunities appear only for exact master-guide room/game/level matches. Sync summary announces verified gains from matching before/after sources only; no background requests, fabricated scores or advice. Use optional reduced-motion transitions and safe-area icon.

Player-requested simplification: full avatar scorecards stay visible; Play next lists verified gaps in lowest-level-first order, without a random picker.

## Tournament view
Keep the full co-op score cabinet. Levels left and Play next show one compact shared season/rank strip beneath it, with a single verification date. Compare holds the annual points, rank, qualifying status, all-time points, and previous-season captures; do not duplicate these in the general comparison table. Keep the four existing navigation tabs. Show current-season status only for matching official annual data, mark old or incomplete checks, and never label an archived pre-year-end rank as a final qualification.
