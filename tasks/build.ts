import { build } from 'esbuild'
import { copy } from 'std/fs/copy.ts'
import { ensureDir } from 'std/fs/ensure_dir.ts'

// Clean dist directory
try {
  await Deno.remove('./dist', { recursive: true })
} catch {
  // Directory doesn't exist, ignore
}

await ensureDir('./dist')

// Build TypeScript files
await build({
  entryPoints: ['./src/content.entry.ts'],
  bundle: true,
  outfile: './dist/content.js',
  format: 'iife',
  target: 'chrome88',
  loader: {
    '.css': 'text',
  },
  external: ['chrome'],
})

// Copy static files
await copy('./src/manifest.json', './dist/manifest.json')
await copy('./src/icons', './dist/icons', { overwrite: true })

console.log('✅ Build complete!')
console.log('📁 Extension files are in the ./dist folder')
console.log('🚀 Load ./dist as an unpacked extension in Chrome')

Deno.exit(0)
