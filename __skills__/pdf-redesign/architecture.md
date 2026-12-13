# PDF System Architecture

The new PDF generation system is built on a modular, component-based architecture. This separation of concerns allows for high maintainability, reusability, and scalability.

## Directory Structure

```text
pdf/
├── generators/       # High-level orchestrators for different document types
├── components/       # Reusable UI elements (Header, Footer, Cards, etc.)
├── utils/            # Design tokens, formatters, and drawing helpers
├── templates/        # Document layouts that assemble components
└── assets/           # Fonts, icons, and static images
```

## Core Principles

1. **Separation of Logic & Presentation**: Generators handle the data orchestration, while components and templates handle the visual rendering.
2. **Design Tokens**: All visual properties (colors, spacing, typography) are centralized in the `utils/` directory.
3. **Component Reusability**: Components like `Header`, `Footer`, and `Card` are designed to be used across multiple document types.
4. **Drawing Helpers**: Complex PDFKit drawing logic (rounded rects, shadows, badges) is abstracted into `drawHelpers.js`.
5. **Template-Driven**: Different document styles (Premium, Compact, Corporate) can be easily created by defining new templates.
