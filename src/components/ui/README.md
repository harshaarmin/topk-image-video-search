# TopK UI system

The application uses one visual contract for controls:

- Google Material Symbols Rounded for icons, with 20px mobile, 22px tablet, and 24px desktop glyph sizing.
- 40px minimum touch targets for buttons and fields.
- 12px control radius, 16px mobile page gutters, and 24px desktop page gutters.
- Integer font sizes only; no fractional type values.

Use `Button`, `IconButton`, `TextField`, and the exports from `icons.tsx` for all new UI. Feature components import icons from this local adapter so the rendered icon system stays consistent and the project does not carry a second icon library.
