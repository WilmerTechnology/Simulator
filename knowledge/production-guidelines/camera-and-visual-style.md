---
title: Camera, framing and visual style for 9:16 ball races
area: production-guidelines
last_verified: 2026-11-28
review_by: 2027-11-28
confidence: mixed        # safe-zone figures from Meta ads guide / third parties; camera rules from PoC
sources: [S030, S050, S051, S052, S057]
related_research: [2026-11-28-physics-remotion-production]
---

# Camera & visual style

## Safe zones (1080×1920)
- [FACT][S050] Facebook Reels: 9:16, 1080×1920 recommended.
- [FACT][S051] Meta's Reels **ads** guide: keep ~14% top, ~35% bottom and ~6% each side free
  of text/logos. Not an official organic-Reels rule, but a conservative default.
- [FACT][S052] Google publishes vertical safe-zone overlays for YouTube ads; exact Shorts UI
  pixels vary by device and third-party guides disagree.
- [REC] Our layout rule: key text between y≈170 and y≈1250, x≈60 to x≈880 (avoid right-side
  action buttons and bottom caption/title area). Keep the **race action** in the central
  band too; nothing important in the bottom ~35%.

## Camera rules (from PoC) [S057]
1. **Chase cam:** follow the smoothed mean of the top-3 *unfinished* balls (windowed average
   over ~12 past frames — a pure function of the frame, so parallel-render safe [S030]).
2. **Never follow finished balls** — they leave the track (PoC v1 camera ended on empty floor/sky).
3. **Finish cam:** blend (≈12 frames) to a fixed, wide, high shot of the finish line before
   the winner arrives; photo finishes must be readable.
4. **Cut after the result:** end ~2.5 s after the podium is decided (PoC v1 had 8 s of dead time).
5. Camera behind and above the pack (≈7.5 m up, 9 m back for 0.4 m balls), FOV ≈55°.
6. [REC, untested] Add shot variety for longer races: overhead for peg fields, side view for
   jumps, slow-motion replays of photo finishes.

## Visual style
- [INTERP] Bright, saturated, distinct ball colours on a light neutral track read well at
  phone size; give each ball a band or pattern so spin is visible [S057].
- [REC] Live standings panel (top-left) + title; winner announcement in white with coloured
  shadow (dark-coloured names were unreadable as coloured text [S057]).
- [REC] Lighting: ambient + one directional key light is cheap and clear on CPU rendering;
  shadows/post-processing raise render cost — measure before adopting.
- Final palette and typography are brand decisions (M5, `brand/channel-identity.md`).

## Superseded
_None yet._
