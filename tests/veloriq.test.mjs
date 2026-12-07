import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

test('vite config does not expose GEMINI_API_KEY to client bundle', () => {
  const viteConfig = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8');
  assert.ok(!viteConfig.includes('GEMINI_API_KEY'), 'vite.config.ts must not inject GEMINI_API_KEY');
});

test('package.json metadata and dependencies are clean', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.name, 'veloriq');
  assert.ok(!pkg.dependencies['@google/genai'], '@google/genai should be removed');
  assert.ok(!pkg.dependencies.express, 'express should be removed');
  assert.ok(!pkg.dependencies.dotenv, 'dotenv should be removed');
  assert.ok(pkg.scripts.test, 'test script should exist');
  assert.ok(pkg.scripts.lint, 'lint script should exist');
});

test('no native alert() dialogs remain in storefront UI components', () => {
  const componentsDir = path.join(root, 'src', 'components');
  for (const file of fs.readdirSync(componentsDir)) {
    if (!file.endsWith('.tsx')) continue;
    const src = fs.readFileSync(path.join(componentsDir, file), 'utf8');
    assert.ok(!/\balert\s*\(/.test(src), `${file} should not call window.alert()`);
  }
});

test('accessibility landmarks, dialogs, and metadata are present', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('rel="icon"'), 'index.html should include favicon');
  assert.ok(html.includes('property="og:title"'), 'index.html should include Open Graph metadata');
  assert.ok(html.includes('<noscript>'), 'index.html should include noscript fallback');

  const overlay = fs.readFileSync(path.join(root, 'src', 'components', 'HtmlOverlay.tsx'), 'utf8');
  assert.ok(overlay.includes('aria-label="Open navigation menu"'), 'Menu trigger should be an accessible button');
  assert.ok(!overlay.includes('href="#"'), 'No placeholder href="#" links should remain');

  const css = fs.readFileSync(path.join(root, 'src', 'index.css'), 'utf8');
  assert.ok(css.includes(':focus-visible'), 'CSS should include :focus-visible styles');
  assert.ok(css.includes('prefers-reduced-motion'), 'CSS should respect prefers-reduced-motion');
});

test('3D WatchModel disposes GPU resources on unmount', () => {
  const model = fs.readFileSync(path.join(root, 'src', 'components', 'WatchModel.tsx'), 'utf8');
  assert.ok(model.includes('.dispose()'), 'WatchModel should dispose Three.js materials/textures');
  const canvasContainer = fs.readFileSync(path.join(root, 'src', 'components', 'CanvasContainer.tsx'), 'utf8');
  assert.ok(canvasContainer.includes('WebGLErrorBoundary'), 'CanvasContainer should include WebGLErrorBoundary');
});
