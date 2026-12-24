import { dirname, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const here = dirname(fileURLToPath(import.meta.url));

// Engine modules are imported with a cache stamp (e.g. '../js/quests.js?v=20261028r3').
// Vite would treat the stamped and unstamped specifiers as two modules, so the engine
// would load twice. Strip the stamp so every import resolves to one file.
const stripStamp = {
  name: 'strip-v-stamp', enforce: 'pre',
  resolveId(source, importer) {
    if (!importer || !source.startsWith('.') || !/\?v=[\w.-]+$/.test(source)) return null;
    return resolve(dirname(importer.split('?')[0]), source.replace(/\?v=[\w.-]+$/, ''));
  },
};

// r160 is a single file, even after tree shaking. Move its standalone GLSL
// table into a static module without editing the vendor or rewriting any GLSL.
const three = resolve(here, 'vendor/three.module.js');
const shaders = 'virtual:three-shaders';
const splitShaders = {
  name: 'split-three-shaders', apply: 'build',
  resolveId(id) { if (id === shaders) return '\0' + shaders; },
  load(id) {
    if (id !== three && id !== '\0' + shaders) return;
    const source = readFileSync(three, 'utf8');
    const table = source.match(/^var alphahash_fragment = [\s\S]*?^const ShaderChunk = \{[\s\S]*?^\};/m);
    if (!table) this.error('Review the vendored Three shader table before upgrading');
    return id === three
      ? source.replace(table[0], `import { ShaderChunk } from '${shaders}';`)
      : `${table[0]}\nexport { ShaderChunk };`;
  },
};

export default defineConfig({
  root: here,
  base: './',
  plugins: [stripStamp, splitShaders, react()],
  resolve: {
    alias: { three: resolve(here, 'src/three.js') },
  },
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'app',
    rolldownOptions: {
      input: { index: resolve(here, 'index.html') },
      // Keep startup synchronous, including offline. Vite preloads these
      // independent chunks and assemble-site includes all of them in BUILD_URLS.
      output: {
        codeSplitting: {
          groups: [
            { name: 'shaders', test: /virtual:three-shaders$/ },
            { name: 'three', test: /\/vendor\/three\.module\.js$/ },
            { name: 'portraits', test: /\/js\/portrait[^/]+\.js$/ },
            // Six original portraits, split in two so each chunk stays under the 500 KB budget.
            { name: 'portraits-sea', test: /\/src\/art\/portrait-(ariel|moana|jasmine)\.js$/ },
            { name: 'portraits-land', test: /\/src\/art\/portrait-(anna|tiana|aurora)\.js$/ },
            { name: 'react', test: /\/node_modules\/(react|react-dom|scheduler)\// },
            { name: 'world', test: /\/js\/(world|bayou|cove|garden|glen|harbor|isle|library|sunwheel|frostwork|skyview|toyWorkshop)\.js$/ },
          ],
        },
      },
    },
  },
});
