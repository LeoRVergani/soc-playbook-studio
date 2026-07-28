import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const headers = readFileSync(new URL('../_headers', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

test('shell principal usa rolagem vertical no workspace', () => {
  assert.match(css, /html,body,#app\{width:100%;height:100%;margin:0\}/);
  assert.match(css, /\.app-shell\{[^}]*height:100dvh[^}]*overflow:hidden/);
  assert.match(css, /\.main\{[^}]*min-height:0[^}]*overflow:hidden/);
  assert.match(css, /\.workspace\{[^}]*min-height:0[^}]*overflow-y:auto/);
});

test('tema claro define sidebar clara e item ativo legivel', () => {
  assert.match(css, /html\[data-theme="light"\]\{[^}]*--sidebar-bg:#fff/);
  assert.match(css, /\.sidebar\{[^}]*background:var\(--sidebar-bg\)/);
  assert.match(css, /\.nav-item\.active\{[^}]*color:var\(--text\)/);
});

test('planilha usa rolagem horizontal propria sem capturar eixo vertical', () => {
  assert.match(css, /\.spreadsheet \.table-scroll\{overflow-x:auto;overflow-y:visible/);
  assert.match(css, /\.spreadsheet-table\{[^}]*table-layout:fixed/);
  assert.match(app, /function matrixCellHtml/);
  assert.match(app, /<input class="matrix-field"/);
  assert.match(app, /<textarea class="matrix-field"/);
});

test('app nao registra listener global de wheel ou touchmove', () => {
  assert.doesNotMatch(app, /addEventListener\(['"`](wheel|mousewheel|DOMMouseScroll|touchmove)['"`]/);
});

test('preview de seta do workflow pode ser cancelado', () => {
  assert.match(app, /function cancelConnection/);
  assert.match(app, /Cancelar seta/);
  assert.match(app, /event\.key===['"`]Escape['"`]&&connecting/);
  assert.match(app, /path\.setAttribute\(['"`]d['"`],['"`]['"`]\)/);
});

test('confirmacoes e entradas usam modal do design system', () => {
  assert.doesNotMatch(app, /window\.confirm|window\.prompt/);
  assert.match(app, /function confirmDelete/);
  assert.match(app, /function promptText/);
  assert.match(app, /dialog\.showModal\(\)/);
});

test('deploy em ambiente corporativo nao define CSP que bloqueia scripts injetados', () => {
  assert.doesNotMatch(html, /Content-Security-Policy/i);
  assert.doesNotMatch(headers, /Content-Security-Policy/i);
});

test('dashboard vazio preserva alinhamento dos cards', () => {
  assert.match(html, /class="panel dashboard-panel"/);
  assert.match(html, /empty-state compact/);
  assert.match(css, /\.dashboard-panel\{display:grid/);
  assert.match(css, /\.empty-state\.compact/);
  assert.match(app, /empty-state compact/);
});

test('layout responsivo usa menu mobile e grids fluidos', () => {
  assert.match(html, /id="mobileMenuBtn"/);
  assert.match(app, /mobileMenuBtn\.onclick/);
  assert.match(app, /mobile-open/);
  assert.match(css, /--layout-gap:1rem/);
  assert.match(css, /\.stats-grid\{grid-template-columns:repeat\(auto-fit,minmax/);
  assert.match(css, /\.cards-grid,\.template-grid\{grid-template-columns:repeat\(auto-fit,minmax/);
  assert.match(css, /@media \(max-width:960px\).*\.topbar\{position:sticky/s);
  assert.match(css, /@media \(max-width:640px\).*\.hero\{grid-template-columns:1fr\}/s);
});

test('mobile possui interacoes touch e workflow acessivel', () => {
  assert.match(app, /function addNodeAtViewportCenter/);
  assert.match(app, /event\.preventDefault\(\);checkpoint\(\);const p=canvasPoint/);
  assert.match(css, /touch-action:manipulation/);
  assert.match(css, /\.workflow-viewport\{touch-action:pan-x pan-y\}/);
  assert.match(css, /\.workflow-node,\.node-header,\.handle/);
  assert.match(css, /@media \(max-width:960px\).*\.workflow-shell \.palette\{display:block/s);
  assert.match(css, /@media \(max-width:960px\).*\.handle\{width:24px;height:24px/s);
  assert.match(css, /@media \(max-width:960px\).*\.button\{min-height:44px/s);
  assert.match(sw, /soc-playbook-studio-v6/);
});
