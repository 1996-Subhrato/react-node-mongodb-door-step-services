# Rendering Flow

The process of generating a PDF follows a predictable lifecycle:

## 1. Initialization
The `policyGenerator.generate()` function initializes the `PDFDocument` with zero margins and A4 size.

## 2. Template Selection
Based on the request, a specific template is selected.

## 3. Sequential Rendering
The template calls component `render()` functions one by one. Each component:
- Receives the `doc` object.
- Draws its specific UI elements using design tokens and drawing helpers.
- Calculates its own height and returns it to the template to update the vertical cursor (`y`).

## 4. Finalization
The template finishes by rendering fixed elements like the footer. The generator then ends the document stream and resolves the promise.

## Data Flow Diagram
```mermaid
graph TD
    A[API Call] --> B[pdfGenerator.js]
    B --> C[policyGenerator.js]
    C --> D[PremiumTemplate.js]
    D --> E[Header.js]
    D --> F[Cards.js]
    D --> G[Footer.js]
    E & F & G --> H[PDFKit Stream]
    H --> I[Final PDF File]
```
