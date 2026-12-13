# Future Enhancements

The current PDF system is highly extensible. Recommended future improvements:

## 1. Multi-Page Support
Implement automatic page breaking in the `policyGenerator` for very long add-on lists or policy terms.

## 2. Dynamic QR Codes
Integrate a QR code generation library (like `qrcode`) to replace the current placeholder with a real verification URL.

## 3. Custom Fonts
Embed premium fonts like 'Inter' or 'Roboto' by placing `.ttf` files in `assets/fonts/` and registering them in `typography.js`.

## 4. Charts & Visuals
Add premium charts for IDV depreciation or coverage comparisons using PDFKit's vector drawing APIs.

## 5. Localization
Extend `formatters.js` and components to support multiple languages based on the customer's profile.

## 6. Template Engine Integration
Optionally integrate a lightweight templating engine if dynamic content layout becomes extremely complex.
