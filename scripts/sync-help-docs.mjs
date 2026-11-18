import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const front = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const docs = path.resolve(process.argv[2] || path.join(front, '../bitpongo-doc'));
const { exportHelp } = await import(pathToFileURL(path.join(docs, 'scripts/export-help.mjs')).href);
const result = await exportHelp({ root: docs, output: path.join(front, 'public/help-docs') });
console.log(
  `Synced ${result.articles.length} guides from ${docs}. Run this after documentation changes; generated files are committed for standalone H5 builds.`,
);
