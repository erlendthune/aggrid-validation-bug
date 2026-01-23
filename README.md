# AG Grid Validation Bug: ServerSideRowModelModule suppresses RowSelectionModule error

## Quick Start

```bash
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

## Bug Summary

When `ServerSideRowModelModule` is registered, the `ValidationModule` fails to report errors for missing `RowSelectionModule`, even on grids using `clientSide` row model.

This is a common scenario in real-world applications that use **both** client-side and server-side grids:
- `ClientSideRowModelModule` is registered for simple grids
- `ServerSideRowModelModule` is registered for grids with large datasets
- `RowSelectionModule` is accidentally omitted

The validation error that should appear is suppressed because `ServerSideRowModelModule` includes its own selection handling.

## Expected Behavior

`ValidationModule` should display an error indicating that `RowSelectionModule` is not registered when `rowSelection` config is used on a client-side grid.

## Actual Behavior

- **Without `ServerSideRowModelModule`**: Validation error appears correctly ✅
- **With `ServerSideRowModelModule`**: No error on either grid ❌

## Demo

The example shows two grids:
1. **Client-Side Grid** (`rowModelType="clientSide"`) - Uses standard `rowData` prop
2. **Server-Side Grid** (`rowModelType="serverSide"`) - Uses a mock datasource

Both have `rowSelection` enabled with `checkboxes: true`, but `RowSelectionModule` is not registered.

**Notice:** The checkboxes in front of the rows are missing because `RowSelectionModule` is not registered. Check the browser console - there is **no error message** warning about this!

## Steps to Reproduce

1. Clone this repo
2. `npm install`
3. `npm run dev`
4. Open browser console - observe: No validation error for either grid

5. Edit `src/App.tsx` and comment out `ServerSideRowModelModule` from the module registration
6. Refresh the page
7. Observe: Validation error now appears correctly for the client-side grid

## Environment

- AG Grid version: (check package.json)
- React version: 19.x
- Build tool: Vite

## Impact

This bug can cause silent failures in applications that:
- Use both `ClientSideRowModelModule` and `ServerSideRowModelModule` (common in real projects)
- Accidentally omit `RowSelectionModule` from their module registration
- Rely on `ValidationModule` to catch configuration errors

Row selection silently fails to work on client-side grids, making it difficult to debug the missing module.

---

## Original Vite Template Info

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
