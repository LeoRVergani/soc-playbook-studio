import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultState, normalizeState, toMermaid, toMarkdown, toCsv, validateState, diffVersions } from '../core.mjs';
import { templates, applyTemplate } from '../templates.mjs';

test('estado padrão possui fluxo conectado', () => {
  const state = createDefaultState();
  assert.ok(state.nodes.length >= 5);
  assert.ok(state.edges.length >= 4);
  assert.ok(state.nodes.some(n => n.type === 'start'));
  assert.ok(state.nodes.some(n => n.type === 'end'));
});

test('Mermaid inclui setas e decisões', () => {
  const result = toMermaid(createDefaultState());
  assert.match(result, /^flowchart LR/m);
  assert.match(result, /-->/);
  assert.match(result, /\{O alerta é verdadeiro e relevante\?\}/);
});

test('Markdown inclui fluxo Mermaid e matriz', () => {
  const state = createDefaultState();
  const md = toMarkdown(state);
  assert.match(md, /```mermaid/);
  assert.match(md, /## 6\. Matriz operacional/);
  assert.match(md, /JSON original/);
});

test('CSV usa separador pt-BR e BOM', () => {
  const csv = toCsv(createDefaultState());
  assert.equal(csv.charCodeAt(0), 0xFEFF);
  assert.match(csv, /;/);
});

test('validação detecta ausência de log original', () => {
  const state = createDefaultState();
  state.sections.inputs = [{ id:'x', text:'Somente resumo da IA' }];
  const result = validateState(state);
  assert.ok(result.issues.some(i => i.code === 'RAW_LOG'));
});

test('normalização recupera coleções ausentes', () => {
  const normalized = normalizeState({ meta:{ title:'Teste' }, nodes:null });
  assert.ok(Array.isArray(normalized.nodes));
  assert.equal(normalized.meta.title, 'Teste');
});

test('catálogo contém pelo menos 25 templates não vazios', () => {
  assert.ok(templates.length >= 25);
  for (const template of templates) {
    assert.ok(template.title);
    assert.ok(template.objective);
    assert.ok(template.inputs.length);
  }
});

test('aplicar template cria fluxo, matriz e entradas', () => {
  const state = applyTemplate('phishing');
  assert.equal(state.meta.title, 'Phishing');
  assert.ok(state.nodes.length >= 8);
  assert.ok(state.edges.length >= 6);
  assert.ok(state.matrixRows.length >= 4);
});

test('diff identifica alterações', () => {
  const a = { meta:{ title:'A' } };
  const b = { meta:{ title:'B' } };
  const diff = diffVersions(a,b);
  assert.ok(diff.some(d => d.path === 'meta.title'));
});
