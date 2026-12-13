# Reusable Components

The following components are available for building PDF documents:

| Component | Description |
|-----------|-------------|
| **Header** | Premium branded top bar with logo and document title. |
| **Footer** | Compliance notes, transaction info, and bottom brand bar. |
| **PolicySummaryCard** | High-level snapshot of policy status and validity. |
| **CustomerInfoCard** | Grid/List of insured person's details. |
| **VehicleInfoCard** | Detailed vehicle specifications and IDV. |
| **CoverageCard** | Summary of the plan and selected add-ons. |
| **PremiumBreakdownCard**| Invoice-style financial breakdown. |
| **QRSection** | Security verification section with QR placeholder. |
| **SignatureSection** | Digital signature and signatory info. |
| **TermsSection** | Standard terms and conditions block. |

## Usage Pattern

Each component exposes a `render(doc, data, ...params)` function. This function handles all internal drawing logic and returns the height consumed or the next Y coordinate.

Example:
```javascript
const Header = require('../components/Header');
let y = Header.render(doc, policy);
```
