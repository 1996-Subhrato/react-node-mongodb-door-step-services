# Design Tokens

Design tokens are the visual atoms of our PDF system. They ensure that every component speaks the same visual language.

## Colors (`utils/colors.js`)
We use a slate-based scale for depth and a vibrant blue for brand identity.
- **PRIMARY**: `#2563eb` (Vibrant Blue)
- **SUCCESS**: `#059669` (Emerald Green)
- **DANGER**: `#dc2626` (Red)
- **BG_SOFT**: `#f1f5f9` (Slate 100)
- **TEXT_HEADING**: `#0f172a` (Slate 900)

## Spacing (`utils/spacing.js`)
- **PAGE_MARGIN**: 40pt
- **CARD_PADDING**: 15pt
- **SECTION_GAP**: 25pt
- **BORDER_RADIUS**: 8pt

## Usage in Code
Always import tokens rather than hardcoding values:
```javascript
const COLORS = require('../utils/colors');
doc.fillColor(COLORS.PRIMARY).rect(...);
```
