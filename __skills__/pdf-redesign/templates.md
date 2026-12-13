# PDF Templates

Templates are responsible for the overall layout and assembly of components.

## Available Templates

### 1. Premium Template (`premium-template.js`)
The flagship template designed for policy schedules. It features a rich, multi-section layout optimized for a single-page A4 document.

**Layout Flow:**
- Header (Full width)
- Policy Snapshot (Hero card)
- Info Details (Two-column grid)
- Coverage Benefits (Full-width card)
- Financials & QR (Split section)
- Signature & Terms
- Footer (Fixed bottom)

## Creating a New Template

To create a new template, follow these steps:
1. Create a new file in `pdf/templates/`.
2. Import the required components and utils.
3. Export a `render(doc, data)` function.
4. Orchestrate the `render` calls for components, managing the `y` coordinate for vertical flow.
