/**
 * Loader hooks that make Node resolve imports the same way Vite does, so the
 * test runner can import application modules exactly as the app writes them:
 *
 *   - the `@/…` path alias from tsconfig.json / vite.config.ts
 *   - extensionless specifiers (`./grading` -> `./grading.ts`)
 *   - directory imports (`../src/content` -> `../src/content/index.ts`)
 */
import { pathToFileURL, fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import path from 'node:path';

const SRC = path.resolve(import.meta.dirname, '..', 'src');
const EXTS = ['.ts', '.tsx', '.js', '.mjs'];

/** Finds the real file for a bundler-style, extensionless path. */
function resolveFile(absPath) {
  if (existsSync(absPath) && path.extname(absPath)) return absPath;
  for (const ext of EXTS) {
    const withExt = absPath + ext;
    if (existsSync(withExt)) return withExt;
  }
  for (const ext of EXTS) {
    const asIndex = path.join(absPath, 'index' + ext);
    if (existsSync(asIndex)) return asIndex;
  }
  return null;
}

export function resolve(specifier, context, next) {
  let absPath = null;

  if (specifier.startsWith('@/')) {
    absPath = path.join(SRC, specifier.slice(2));
  } else if (specifier.startsWith('./') || specifier.startsWith('../')) {
    const parentPath = context.parentURL?.startsWith('file:')
      ? path.dirname(fileURLToPath(context.parentURL))
      : null;
    if (parentPath) absPath = path.resolve(parentPath, specifier);
  }

  if (absPath) {
    const found = resolveFile(absPath);
    if (found) return next(pathToFileURL(found).href, context);
  }

  return next(specifier, context);
}
