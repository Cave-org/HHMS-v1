# Fonts

The site uses **Luxe Uno** (by Fontastica / Designova). It's a commercial font, so the files aren't included in the repo by default.

1. Buy a **web font licence** for Luxe Uno (MyFonts or Fontspring).
2. Put the `.woff2` files in this folder with these names:

| File | Weight |
|---|---|
| `LuxeUno-Light.woff2` | 300 |
| `LuxeUno-Regular.woff2` | 400 |
| `LuxeUno-Medium.woff2` | 500 |
| `LuxeUno-SemiBold.woff2` | 600 |
| `LuxeUno-Bold.woff2` | 700 |

3. Uncomment `import "./luxe-uno.css";` in `src/app/layout.tsx`.

If your files have different names, either rename them or update the `@font-face` rules in `src/app/luxe-uno.css`.

Until the files are added, the site falls back to Inter.
