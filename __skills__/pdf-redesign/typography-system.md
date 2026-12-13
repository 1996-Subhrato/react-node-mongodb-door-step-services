# Typography System

The PDF typography system is built for maximum readability and a professional "fintech" aesthetic.

## Font Families
We use standard Helvetica for broad compatibility and fast rendering:
- **Helvetica-Bold**: Used for headings, labels, and emphasized values.
- **Helvetica**: Used for body text and secondary information.
- **Helvetica-Oblique**: Used for digital signatures and subtle notes.

## Font Scale

| Level | Size (pt) | Weight | Use Case |
|-------|-----------|--------|----------|
| **HERO** | 24 | Bold | Main brand logo / Primary title |
| **TITLE** | 18 | Bold | Section titles / Page titles |
| **HEADING**| 14 | Bold | Card titles / Group headers |
| **BODY** | 10 | Regular | Main content / Data values |
| **LABEL** | 8 | Bold | Field labels / Metadata |
| **SMALL** | 7 | Regular | Footer / Terms / Fine print |

## Implementation
Typography is centralized in `utils/typography.js` and applied consistently across all components.
