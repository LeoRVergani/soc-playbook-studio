export const SCHEMA_VERSION = 2;

export function uid(prefix = 'id') {
  const random = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${random}`;
}

export function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function slugify(value = 'playbook') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'playbook';
}

export function createBaseNode(type, x, y, title) {
  const outputs = type === 'decision'
    ? [
        { id: uid('out'), label: 'Sim', condition: 'true' },
        { id: uid('out'), label: 'Não', condition: 'false' },
        { id: uid('out'), label: 'Inconclusivo', condition: 'unknown' },
      ]
    : type === 'end'
      ? []
      : [{ id: uid('out'), label: 'Próximo', condition: '' }];
  return {
    id: uid('node'),
    type,
    x,
    y,
    width: type === 'decision' ? 240 : 220,
    title: title || NODE_LABELS[type] || 'Etapa',
    description: '',
    owner: '',
    tool: '',
    evidence: '',
    sla: '',
    approvalRequired: type === 'approval',
    rollback: '',
    inputs: [{ id: 'input', label: 'Entrada' }],
    outputs,
    customFields: [],
  };
}

export const NODE_LABELS = {
  start: 'Início',
  end: 'Fim',
  trigger: 'Gatilho',
  receive: 'Receber alerta',
  collect: 'Coletar dados',
  action: 'Ação manual',
  automation: 'Automação',
  decision: 'Decisão',
  approval: 'Aprovação humana',
  wait: 'Espera / SLA',
  escalation: 'Escalonamento',
  notification: 'Notificação',
  evidence: 'Preservar evidência',
  containment: 'Contenção',
  eradication: 'Erradicação',
  recovery: 'Recuperação',
  rollback: 'Rollback',
  runbook: 'Runbook',
  subplaybook: 'Subplaybook',
  note: 'Nota',
};

export function createDefaultState() {
  const start = createBaseNode('start', 60, 160, 'Alerta recebido');
  const validate = createBaseNode('action', 330, 150, 'Validar alerta e preservar log bruto');
  const decision = createBaseNode('decision', 620, 130, 'O alerta é verdadeiro e relevante?');
  const investigate = createBaseNode('action', 930, 70, 'Enriquecer e investigar');
  const close = createBaseNode('end', 930, 330, 'Encerrar como falso positivo');
  const contain = createBaseNode('containment', 1230, 60, 'Executar contenção aprovada');
  const finish = createBaseNode('end', 1520, 60, 'Documentar e encerrar');

  const edge = (source, sourceHandle, target, label, condition = '') => ({
    id: uid('edge'), source, sourceHandle, target, targetHandle: 'input', label, condition, type: 'smooth', animated: false,
  });

  return {
    schemaVersion: SCHEMA_VERSION,
    preferences: { theme: 'dark', mode: 'beginner', zoom: 1 },
    meta: {
      id: 'PB-SOC-001',
      title: 'Tratamento de IP potencialmente malicioso',
      description: 'Playbook para triagem e resposta a alertas de comunicação com indicadores de rede suspeitos.',
      version: '1.0.0',
      status: 'Draft',
      classification: 'Uso interno',
      author: '',
      owner: 'SOC',
      approver: '',
      team: 'Blue Team',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      nextReview: '',
      language: 'pt-BR',
      environment: 'Demonstração',
      tags: ['wazuh', 'dfir-iris', 'network'],
      technologies: ['Wazuh', 'DFIR-IRIS', 'n8n'],
    },
    sections: {
      objectives: [item('Padronizar triagem, investigação, contenção e documentação sem substituir a evidência original.')],
      scopes: [item('Alertas de rede originados no Wazuh e encaminhados ao DFIR-IRIS por automação.')],
      exclusions: [item('Scanners corporativos autorizados e atividades previamente aprovadas.')],
      triggers: [item('Alerta de comunicação com IP de reputação maliciosa ou detecção de IPS.')],
      inputs: [
        item('JSON original do alerta'), item('full_log'), item('IDs da fonte e timestamps com timezone'), item('origem, destino, portas e ação'),
      ],
      closeCriteria: [item('Escopo e impacto avaliados'), item('Evidências preservadas'), item('Ações e responsáveis documentados')],
      metrics: [item('MTTA'), item('MTTC'), item('MTTR'), item('Taxa de falso positivo')],
      custom: [],
    },
    roles: [
      { id: uid('role'), role: 'SOC N1', responsibility: 'Triagem, validação inicial e registro', canContain: false, channel: 'DFIR-IRIS' },
      { id: uid('role'), role: 'SOC N2', responsibility: 'Investigação aprofundada e recomendação', canContain: false, channel: 'Caso e canal técnico' },
      { id: uid('role'), role: 'Coordenação', responsibility: 'Autorizar ações de maior impacto', canContain: true, channel: 'Canal de incidente' },
    ],
    severityMatrix: [
      { id: uid('sev'), confidence: 'Alta', impact: 'Nenhum', criticality: 'Média', scope: 'Único ativo', result: 'Média' },
      { id: uid('sev'), confidence: 'Alta', impact: 'Confirmado', criticality: 'Alta', scope: 'Múltiplos ativos', result: 'Crítica' },
    ],
    nodes: [start, validate, decision, investigate, close, contain, finish],
    edges: [
      edge(start.id, start.outputs[0].id, validate.id, 'Próximo'),
      edge(validate.id, validate.outputs[0].id, decision.id, 'Validado'),
      edge(decision.id, decision.outputs[0].id, investigate.id, 'Sim', 'alert.validated === true'),
      edge(decision.id, decision.outputs[1].id, close.id, 'Não', 'alert.validated === false'),
      edge(investigate.id, investigate.outputs[0].id, contain.id, 'Contenção necessária'),
      edge(contain.id, contain.outputs[0].id, finish.id, 'Concluído'),
    ],
    matrixColumns: [
      col('phase', 'Fase'), col('title', 'Ação'), col('owner', 'Responsável'), col('tool', 'Ferramenta'),
      col('input', 'Entrada'), col('output', 'Resultado esperado'), col('approval', 'Aprovação'), col('rollback', 'Rollback'), col('sla', 'SLA'),
    ],
    matrixRows: [
      row({ phase: 'Triagem', title: 'Preservar alerta original', owner: 'SOC N1', tool: 'Wazuh / DFIR-IRIS', input: 'JSON e full_log', output: 'Evidência íntegra', approval: 'Não', rollback: 'N/A', sla: '10 min' }),
      row({ phase: 'Investigação', title: 'Correlacionar origem e destino', owner: 'SOC N2', tool: 'Wazuh / Check Point', input: 'IoCs e ativo', output: 'Contexto validado', approval: 'Não', rollback: 'N/A', sla: '30 min' }),
      row({ phase: 'Contenção', title: 'Bloquear indicador quando autorizado', owner: 'Redes', tool: 'Firewall', input: 'Aprovação e IoC', output: 'Bloqueio confirmado', approval: 'Sim', rollback: 'Remover regra criada', sla: '15 min' }),
    ],
    timeline: [
      timeline('T+00', 'Detecção', 'Alerta recebido e registrado', 'SOC N1', 'Pendente'),
      timeline('T+05', 'Triagem', 'Log bruto preservado e fonte validada', 'SOC N1', 'Pendente'),
      timeline('T+20', 'Investigação', 'Correlação e enriquecimento concluídos', 'SOC N2', 'Pendente'),
    ],
    evidence: [
      evidence('JSON original', 'Wazuh', 'JSON', true),
      evidence('Log bruto / full_log', 'Fonte original', 'Texto', true),
      evidence('Linha do tempo', 'DFIR-IRIS', 'Timeline', true),
    ],
    iocs: [
      { id: uid('ioc'), type: 'IP', value: '203.0.113.10', source: 'Demonstração', confidence: 'Média', tags: ['demo'] },
    ],
    assets: [
      { id: uid('asset'), type: 'Servidor', name: 'srv-demo-01', ip: '192.0.2.20', criticality: 'Alta', owner: 'Equipe de Aplicações', environment: 'Demonstração' },
    ],
    runbooks: [
      { id: uid('runbook'), title: 'Bloquear IP no firewall', objective: 'Aplicar bloqueio temporário autorizado.', prerequisites: 'Aprovação e validação de allowlist.', validation: 'Confirmar regra e ausência de impacto.', rollback: 'Remover exatamente a regra criada.' },
    ],
    versions: [],
    audit: [],
    tabletop: { running: false, startedAt: null, currentNodeId: start.id, notes: [], elapsedSeconds: 0 },
  };
}

function item(text = '') { return { id: uid('item'), text, required: false }; }
function col(key, label) { return { id: uid('col'), key, label, custom: false }; }
function row(values = {}) { return { id: uid('row'), ...values }; }
function timeline(offset, phase, action, owner, status) { return { id: uid('time'), offset, phase, action, owner, status, evidence: '', duration: 5 }; }
function evidence(name, source, format, required) { return { id: uid('evidence'), name, source, format, required, preservation: 'Preservar original', retention: 'Conforme política', hash: '' }; }

export function normalizeState(input) {
  if (!input || typeof input !== 'object') throw new Error('Arquivo inválido: objeto esperado.');
  const base = createDefaultState();
  const state = { ...base, ...input };
  state.schemaVersion = SCHEMA_VERSION;
  state.preferences = { ...base.preferences, ...(input.preferences || {}) };
  state.meta = { ...base.meta, ...(input.meta || {}) };
  state.sections = { ...base.sections, ...(input.sections || {}) };
  for (const key of Object.keys(state.sections)) {
    if (!Array.isArray(state.sections[key])) state.sections[key] = [];
  }
  for (const key of ['roles','severityMatrix','nodes','edges','matrixColumns','matrixRows','timeline','evidence','iocs','assets','runbooks','versions','audit']) {
    if (!Array.isArray(state[key])) state[key] = [];
  }
  state.nodes = state.nodes.map((node, index) => {
    const type = node?.type || 'action';
    const fallback = createBaseNode(type, 60 + index * 260, 120, node?.title);
    const normalized = { ...fallback, ...(node || {}) };
    normalized.inputs = Array.isArray(node?.inputs) && node.inputs.length ? node.inputs : fallback.inputs;
    normalized.outputs = Array.isArray(node?.outputs) ? node.outputs : fallback.outputs;
    normalized.customFields = Array.isArray(node?.customFields) ? node.customFields : [];
    return normalized;
  });
  state.tabletop = { ...base.tabletop, ...(input.tabletop || {}) };
  if (!Array.isArray(state.tabletop.notes)) state.tabletop.notes = [];
  if (!state.tabletop.currentNodeId || !state.nodes.some(n => n.id === state.tabletop.currentNodeId)) {
    state.tabletop.currentNodeId = state.nodes.find(n => n.type === 'start')?.id || state.nodes[0]?.id || null;
  }
  return state;
}

export function validateState(state) {
  const issues = [];
  const add = (level, code, message, target = '') => issues.push({ id: uid('issue'), level, code, message, target });
  if (!state.meta?.title?.trim()) add('error', 'META_TITLE', 'O título do playbook é obrigatório.', 'meta.title');
  if (!state.meta?.owner?.trim()) add('warning', 'META_OWNER', 'Defina um proprietário responsável.', 'meta.owner');
  if (!state.meta?.nextReview) add('warning', 'META_REVIEW', 'Defina a próxima data de revisão.', 'meta.nextReview');
  if (!state.sections?.objectives?.some(i => i.text?.trim())) add('error', 'OBJECTIVE', 'Inclua ao menos um objetivo.', 'objectives');
  if (!state.sections?.scopes?.some(i => i.text?.trim())) add('error', 'SCOPE', 'Inclua ao menos um item de escopo.', 'scopes');
  if (!state.sections?.triggers?.some(i => i.text?.trim())) add('error', 'TRIGGER', 'Inclua ao menos um gatilho.', 'triggers');
  if (!state.sections?.inputs?.some(i => /full_log|log bruto|json original/i.test(i.text || ''))) add('error', 'RAW_LOG', 'Inclua o JSON original ou log bruto como entrada obrigatória.', 'inputs');
  if (!state.nodes?.some(n => n.type === 'start')) add('error', 'FLOW_START', 'O fluxo precisa de um bloco de início.', 'workflow');
  if (!state.nodes?.some(n => n.type === 'end')) add('error', 'FLOW_END', 'O fluxo precisa de pelo menos um encerramento.', 'workflow');

  const nodeIds = new Set(state.nodes.map(n => n.id));
  const outgoing = new Map(state.nodes.map(n => [n.id, []]));
  const incoming = new Map(state.nodes.map(n => [n.id, []]));
  for (const edge of state.edges) {
    if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) add('error', 'BROKEN_EDGE', 'Existe conexão apontando para bloco inexistente.', edge.id);
    outgoing.get(edge.source)?.push(edge);
    incoming.get(edge.target)?.push(edge);
    if (!edge.label?.trim()) add('info', 'EDGE_LABEL', 'Uma conexão está sem rótulo.', edge.id);
  }
  for (const node of state.nodes) {
    if (node.type !== 'start' && (incoming.get(node.id)?.length || 0) === 0) add('warning', 'NO_INPUT', `Bloco isolado sem entrada: ${node.title}`, node.id);
    if (node.type !== 'end' && (outgoing.get(node.id)?.length || 0) === 0) add('error', 'NO_OUTPUT', `Bloco sem próximo caminho: ${node.title}`, node.id);
    if (node.type === 'decision') {
      const labels = (outgoing.get(node.id) || []).map(e => e.label.toLowerCase());
      if (!labels.some(l => ['sim','verdadeiro','yes'].includes(l))) add('warning', 'DECISION_YES', `Decisão sem saída Sim: ${node.title}`, node.id);
      if (!labels.some(l => ['não','nao','falso','no'].includes(l))) add('warning', 'DECISION_NO', `Decisão sem saída Não: ${node.title}`, node.id);
    }
    if (['containment','automation'].includes(node.type) && !node.rollback?.trim()) add('error', 'ROLLBACK', `Ação ${node.title} precisa de rollback.`, node.id);
    if (node.type === 'containment' && !node.approvalRequired) add('warning', 'APPROVAL', `Contenção sem aprovação explícita: ${node.title}`, node.id);
    const combined = `${node.title} ${node.description} ${node.rollback}`;
    if (/(password|senha|token|api[_ -]?key|secret)\s*[:=]\s*\S+/i.test(combined)) add('error', 'SECRET', `Possível segredo exposto no bloco: ${node.title}`, node.id);
  }
  if (!state.evidence?.length) add('error', 'EVIDENCE', 'Defina evidências obrigatórias.', 'evidence');
  if (!state.sections?.closeCriteria?.length) add('warning', 'CLOSE', 'Defina critérios de encerramento.', 'closeCriteria');
  if (!state.roles?.some(r => r.canContain)) add('warning', 'AUTHORITY', 'Nenhum papel possui autoridade de contenção definida.', 'roles');

  const weights = { error: 10, warning: 5, info: 2 };
  const penalty = issues.reduce((total, issue) => total + weights[issue.level], 0);
  const score = Math.max(0, Math.min(100, 100 - penalty));
  const maturity = score >= 92 ? 'Maduro' : score >= 82 ? 'Automatizável' : score >= 70 ? 'Padronizado' : score >= 55 ? 'Operacional' : score >= 35 ? 'Básico' : 'Inicial';
  return { score, maturity, issues };
}

export function toMermaid(state) {
  const ids = new Map(state.nodes.map((node, index) => [node.id, `N${index + 1}`]));
  const lines = ['flowchart LR'];
  for (const node of state.nodes) {
    const id = ids.get(node.id);
    const title = String(node.title || 'Etapa').replace(/[\[\]{}()"`]/g, '').replace(/\n/g, ' ');
    if (node.type === 'decision') lines.push(`    ${id}{${title}}`);
    else if (node.type === 'start' || node.type === 'end') lines.push(`    ${id}([${title}])`);
    else lines.push(`    ${id}[${title}]`);
  }
  for (const edge of state.edges) {
    if (!ids.has(edge.source) || !ids.has(edge.target)) continue;
    const label = String(edge.label || 'Próximo').replace(/[|\[\]{}]/g, '');
    lines.push(`    ${ids.get(edge.source)} -->|${label}| ${ids.get(edge.target)}`);
  }
  return lines.join('\n');
}

function mdList(items = []) {
  return items.length ? items.map(item => `- ${item.text || item}`).join('\n') : '- Não definido';
}

export function toMarkdown(state, validation = validateState(state)) {
  const date = new Date().toLocaleString('pt-BR');
  const matrixHeader = state.matrixColumns.map(c => c.label);
  const matrixRows = state.matrixRows.map(r => state.matrixColumns.map(c => String(r[c.key] ?? '').replaceAll('|', '\\|')));
  const table = [
    `| ${matrixHeader.join(' | ')} |`,
    `| ${matrixHeader.map(() => '---').join(' | ')} |`,
    ...matrixRows.map(cells => `| ${cells.join(' | ')} |`),
  ].join('\n');
  return `# ${state.meta.title}\n\n> **ID:** ${state.meta.id}  \n> **Versão:** ${state.meta.version}  \n> **Status:** ${state.meta.status}  \n> **Classificação:** ${state.meta.classification}  \n> **Responsável:** ${state.meta.owner || 'Não definido'}  \n> **Gerado em:** ${date}\n\n## Sumário\n\n1. Objetivo\n2. Escopo\n3. Gatilhos e entradas\n4. Papéis e responsabilidades\n5. Fluxo visual\n6. Matriz operacional\n7. Evidências, IoCs e ativos\n8. Encerramento e métricas\n9. Validação\n\n## 1. Objetivo\n\n${mdList(state.sections.objectives)}\n\n## 2. Escopo\n\n${mdList(state.sections.scopes)}\n\n### Exclusões\n\n${mdList(state.sections.exclusions)}\n\n## 3. Gatilhos e entradas\n\n### Gatilhos\n\n${mdList(state.sections.triggers)}\n\n### Dados obrigatórios de entrada\n\n${mdList(state.sections.inputs)}\n\n## 4. Papéis e responsabilidades\n\n| Papel | Responsabilidade | Autoridade de contenção | Canal |\n| --- | --- | --- | --- |\n${state.roles.map(r => `| ${r.role} | ${r.responsibility} | ${r.canContain ? 'Sim' : 'Não'} | ${r.channel} |`).join('\n')}\n\n## 5. Fluxo visual\n\n\`\`\`mermaid\n${toMermaid(state)}\n\`\`\`\n\n## 6. Matriz operacional\n\n${table}\n\n## 7. Evidências, IoCs e ativos\n\n### Evidências\n\n${state.evidence.map(e => `- **${e.name}** — Fonte: ${e.source}; formato: ${e.format}; obrigatória: ${e.required ? 'sim' : 'não'}; preservação: ${e.preservation}.`).join('\n') || '- Não definido'}\n\n### IoCs\n\n${state.iocs.map(i => `- ${i.type}: \`${i.value}\` — fonte: ${i.source}; confiança: ${i.confidence}.`).join('\n') || '- Não definido'}\n\n### Ativos\n\n${state.assets.map(a => `- **${a.name}** (${a.ip || 'sem IP'}) — tipo: ${a.type}; criticidade: ${a.criticality}; ambiente: ${a.environment}.`).join('\n') || '- Não definido'}\n\n## 8. Encerramento e métricas\n\n### Critérios de encerramento\n\n${mdList(state.sections.closeCriteria)}\n\n### Métricas\n\n${mdList(state.sections.metrics)}\n\n## 9. Validação\n\n- Pontuação: **${validation.score}/100**\n- Maturidade: **${validation.maturity}**\n- Erros: ${validation.issues.filter(i => i.level === 'error').length}\n- Avisos: ${validation.issues.filter(i => i.level === 'warning').length}\n\n### Pendências\n\n${validation.issues.map(i => `- **${i.level.toUpperCase()} — ${i.code}:** ${i.message}`).join('\n') || '- Nenhuma pendência detectada.'}\n\n## Histórico de versões\n\n${state.versions.map(v => `- ${v.version} — ${v.createdAt} — ${v.reason || 'Sem motivo informado'}`).join('\n') || '- Versão atual ainda não publicada.'}\n`;
}

export function toCsv(state) {
  const quote = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const rows = [state.matrixColumns.map(c => quote(c.label)).join(';')];
  for (const row of state.matrixRows) rows.push(state.matrixColumns.map(c => quote(row[c.key])).join(';'));
  return `\uFEFF${rows.join('\n')}`;
}

export function downloadText(filename, content, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function diffVersions(previous, current) {
  const changes = [];
  const compare = (path, a, b) => {
    if (JSON.stringify(a) === JSON.stringify(b)) return;
    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) {
      changes.push({ path, before: a, after: b });
      return;
    }
    const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
    for (const key of keys) compare(path ? `${path}.${key}` : key, a?.[key], b?.[key]);
  };
  compare('', previous, current);
  return changes.slice(0, 200);
}
