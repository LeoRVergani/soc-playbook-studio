import {
  NODE_LABELS, createDefaultState, createBaseNode, deepClone, downloadText, escapeHtml,
  normalizeState, slugify, toCsv, toMarkdown, toMermaid, uid, validateState, diffVersions,
} from './core.mjs';
import { templates, applyTemplate } from './templates.mjs';

const DB_NAME = 'soc-playbook-studio';
const STORE = 'workspace';
const STATE_KEY = 'active';
const SVG_NS = 'http://www.w3.org/2000/svg';

let state = createDefaultState();
let history = [];
let future = [];
let selected = null;
let connecting = null;
let draggingNode = null;
let tabletopInterval = null;
let pendingImportType = 'json';
let deferredInstallPrompt = null;
let autosaveTimer = null;
let draggedRepeatable = null;
let draggedMatrixRow = null;
let draggedTimeline = null;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const sectionConfig = {
  objectives: { title: 'Objetivos', step: '02', tip: 'Explique o problema tratado, o resultado esperado e o risco reduzido.' },
  scopes: { title: 'Escopo', step: '03', tip: 'Informe ambientes, ativos, usuários, plataformas e dependências cobertas.' },
  exclusions: { title: 'Exclusões e limitações', step: '04', tip: 'Registre situações que não devem acionar o playbook e limitações conhecidas.' },
  triggers: { title: 'Gatilhos', step: '05', tip: 'Defina eventos observáveis que iniciam o procedimento: SIEM, EDR, usuário, inteligência ou acionamento manual.' },
  inputs: { title: 'Dados obrigatórios de entrada', step: '06', tip: 'Preserve alerta original, JSON, full_log, IDs, timestamps e dados técnicos antes de resumir.' },
  closeCriteria: { title: 'Critérios de encerramento', step: '07', tip: 'Não encerre apenas porque um IoC foi bloqueado. Exija escopo, impacto, evidências e pendências documentadas.' },
  metrics: { title: 'Métricas', step: '07B', tip: 'Use métricas de tempo, qualidade, eficácia e automação para melhorar o processo.' },
};

const paletteTypes = [
  'start','trigger','receive','evidence','collect','action','automation','decision','approval','wait','escalation',
  'notification','containment','eradication','recovery','rollback','runbook','subplaybook','note','end',
];

async function openDb() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('IndexedDB indisponível'));
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function loadState() {
  try {
    const db = await openDb();
    const stored = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(STATE_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (stored) return normalizeState(stored);
  } catch (error) {
    console.warn('IndexedDB não pôde ser lido; usando localStorage.', error);
  }
  const fallback = localStorage.getItem('soc-playbook-studio-state');
  return fallback ? normalizeState(JSON.parse(fallback)) : createDefaultState();
}

async function persistState(show = false) {
  state.meta.updatedAt = new Date().toISOString();
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(deepClone(state), STATE_KEY);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (error) {
    localStorage.setItem('soc-playbook-studio-state', JSON.stringify(state));
  }
  $('#saveStatus').textContent = `Salvo ${new Date().toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' })}`;
  if (show) toast('Playbook salvo localmente.');
}

function scheduleSave() {
  clearTimeout(autosaveTimer);
  $('#saveStatus').textContent = 'Salvando...';
  autosaveTimer = setTimeout(() => persistState(false), 450);
}

function checkpoint() {
  history.push(JSON.stringify(state));
  if (history.length > 60) history.shift();
  future = [];
  updateUndoButtons();
}

function undo() {
  if (!history.length) return;
  future.push(JSON.stringify(state));
  state = normalizeState(JSON.parse(history.pop()));
  selected = null;
  renderAll();
  scheduleSave();
}

function redo() {
  if (!future.length) return;
  history.push(JSON.stringify(state));
  state = normalizeState(JSON.parse(future.pop()));
  selected = null;
  renderAll();
  scheduleSave();
}

function updateUndoButtons() {
  $('#undoBtn').disabled = history.length === 0;
  $('#redoBtn').disabled = future.length === 0;
}

function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 2500);
}

function modalDone(dialog, result) {
  dialog.close(result ? 'default' : 'cancel');
}

function confirmDelete(message, title = 'Confirmar ação') {
  return new Promise(resolve => {
    const dialog = $('#modal');
    const confirm = $('#modalConfirm');
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = `<p>${escapeHtml(message)}</p>`;
    confirm.textContent = 'Confirmar';
    confirm.className = 'button danger';
    let settled = false;
    const finish = value => {
      if (settled) return;
      settled = true;
      dialog.onclose = null;
      dialog.oncancel = null;
      confirm.onclick = null;
      confirm.className = 'button primary';
      confirm.textContent = 'Salvar';
      resolve(value);
    };
    confirm.onclick = event => { event.preventDefault(); modalDone(dialog, true); };
    dialog.oncancel = event => { event.preventDefault(); modalDone(dialog, false); };
    dialog.onclose = () => finish(dialog.returnValue === 'default');
    dialog.showModal();
  });
}

function promptText(message, defaultValue = '', title = 'Informar valor') {
  return new Promise(resolve => {
    const dialog = $('#modal');
    const confirm = $('#modalConfirm');
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = `<label>${escapeHtml(message)}<input id="modalPromptInput" value="${escapeHtml(defaultValue)}"></label>`;
    confirm.textContent = 'Confirmar';
    confirm.className = 'button primary';
    let settled = false;
    const finish = value => {
      if (settled) return;
      settled = true;
      const input = $('#modalPromptInput');
      dialog.onclose = null;
      dialog.oncancel = null;
      confirm.onclick = null;
      confirm.textContent = 'Salvar';
      resolve(value ? input?.value ?? '' : null);
    };
    confirm.onclick = event => { event.preventDefault(); modalDone(dialog, true); };
    dialog.oncancel = event => { event.preventDefault(); modalDone(dialog, false); };
    dialog.onclose = () => finish(dialog.returnValue === 'default');
    dialog.showModal();
    requestAnimationFrame(() => $('#modalPromptInput')?.focus());
  });
}

function setView(view) {
  $$('.nav-item').forEach(btn => btn.classList.toggle('active', btn.dataset.view === view));
  $$('.view').forEach(panel => panel.classList.toggle('active', panel.dataset.viewPanel === view));
  if (view === 'workflow') requestAnimationFrame(() => { renderWorkflow(); renderEdges(); });
  if (view === 'tabletop') renderTabletop();
  window.location.hash = view;
}

function renderAll() {
  document.documentElement.dataset.theme = state.preferences.theme;
  document.body.classList.toggle('advanced', state.preferences.mode === 'advanced');
  $('#experienceMode').value = state.preferences.mode;
  $('#themeToggle').textContent = state.preferences.theme === 'dark' ? '☀' : '☾';
  renderHeader();
  renderDashboard();
  renderEditor();
  renderWorkflow();
  renderMatrix();
  renderTimeline();
  renderEvidenceTabs();
  renderTemplates();
  renderQuality();
  renderTabletop();
  renderVersions();
  updateUndoButtons();
}

function renderHeader() {
  $('#activeTitle').textContent = state.meta.title;
  $('#activeStatus').textContent = state.meta.status;
  $('#activeVersion').textContent = `v${state.meta.version}`;
  const result = validateState(state);
  $('#activeScore').textContent = `Qualidade ${result.score}/100`;
}

function renderDashboard() {
  const validation = validateState(state);
  $('#dashboardScore').textContent = validation.score;
  $('#dashboardMaturity').textContent = validation.maturity;
  $$('.score-ring').forEach(el => el.style.setProperty('--score', validation.score));
  const stats = [
    ['Blocos', state.nodes.length, 'no workflow'],
    ['Conexões', state.edges.length, 'setas persistentes'],
    ['Evidências', state.evidence.length, 'fontes definidas'],
    ['Pendências', validation.issues.length, 'itens de qualidade'],
  ];
  $('#statsGrid').innerHTML = stats.map(([label,value,detail]) => `<article class="panel stat-card"><span>${escapeHtml(label)}</span><strong>${value}</strong><small>${escapeHtml(detail)}</small></article>`).join('');
  const coverage = [
    ['Objetivos e escopo', completeness(['objectives','scopes'])],
    ['Gatilhos e entradas', completeness(['triggers','inputs'])],
    ['Fluxo visual', Math.min(100, state.nodes.length * 9 + state.edges.length * 7)],
    ['Evidências e ativos', Math.min(100, state.evidence.length * 18 + state.assets.length * 12)],
    ['Encerramento e métricas', completeness(['closeCriteria','metrics'])],
  ];
  $('#coverageList').innerHTML = coverage.map(([label,value]) => `<div class="progress-item"><span>${escapeHtml(label)}</span><b>${value}%</b><div class="progress-bar"><i style="width:${value}%"></i></div></div>`).join('');
  $('#dashboardIssues').innerHTML = validation.issues.slice(0,5).map(issue => issueHtml(issue)).join('') || '<div class="empty-state compact">Nenhuma pendência detectada.</div>';
}

function completeness(keys) {
  const total = keys.reduce((n,key) => n + (state.sections[key]?.length || 0), 0);
  const filled = keys.reduce((n,key) => n + (state.sections[key]?.filter(i => i.text?.trim()).length || 0), 0);
  return total ? Math.round((filled / total) * 100) : 0;
}

function issueHtml(issue) {
  return `<div class="issue-card ${issue.level}"><span class="issue-dot"></span><div><b>${escapeHtml(issue.code)}</b><p>${escapeHtml(issue.message)}</p></div></div>`;
}

function renderEditor() {
  $$('[data-meta]').forEach(input => input.value = state.meta[input.dataset.meta] ?? '');
  $('#dynamicSections').innerHTML = Object.entries(sectionConfig).map(([key,cfg]) => {
    const items = state.sections[key] || [];
    return `<article class="panel" data-section-card="${key}">
      <div class="panel-heading"><div><span class="step">${cfg.step}</span><h3>${cfg.title}</h3></div><button class="button small primary" data-add-item="${key}">+ Adicionar</button></div>
      <div class="repeatable-list" data-repeatable="${key}">${items.map((item,index) => repeatableItemHtml(key,item,index)).join('')}</div>
      <div class="beginner-tip"><b>Por que isso é importante?</b> ${cfg.tip}</div>
    </article>`;
  }).join('') + renderCustomSections();
  renderRoles();
  renderSeverity();
  bindEditorDynamic();
}

function repeatableItemHtml(section,item,index) {
  return `<div class="repeatable-item" draggable="true" data-item-id="${item.id}" data-section="${section}">
    <span class="drag-handle" title="Arrastar">⠿</span>
    <textarea data-section-input="${section}" data-item-id="${item.id}" aria-label="${escapeHtml(sectionConfig[section]?.title || 'Campo')} ${index+1}">${escapeHtml(item.text || '')}</textarea>
    <button class="icon-button" data-remove-item="${section}" data-item-id="${item.id}" title="Remover" aria-label="Remover item">−</button>
  </div>`;
}

function renderCustomSections() {
  return (state.sections.custom || []).map((section,index) => `<article class="panel" data-custom-section="${section.id}">
    <div class="panel-heading"><div><span class="step">C${index+1}</span><input value="${escapeHtml(section.title)}" data-custom-section-title="${section.id}" aria-label="Título da seção"></div><div><button class="button small primary" data-add-custom-item="${section.id}">+ Campo</button><button class="button small danger" data-remove-custom-section="${section.id}">− Seção</button></div></div>
    <div class="repeatable-list">${(section.items || []).map(item => `<div class="repeatable-item"><span class="drag-handle">⠿</span><div><input value="${escapeHtml(item.label || '')}" data-custom-label="${section.id}:${item.id}" placeholder="Nome do campo"><textarea data-custom-value="${section.id}:${item.id}" placeholder="Valor">${escapeHtml(item.value || '')}</textarea></div><button class="icon-button" data-remove-custom-item="${section.id}:${item.id}">−</button></div>`).join('')}</div>
  </article>`).join('');
}

function bindEditorDynamic() {
  $$('[data-add-item]').forEach(btn => btn.onclick = () => {
    checkpoint(); state.sections[btn.dataset.addItem].push({ id:uid('item'), text:'', required:false }); renderEditor(); scheduleSave();
  });
  $$('[data-remove-item]').forEach(btn => btn.onclick = async () => {
    const list = state.sections[btn.dataset.removeItem];
    const item = list.find(i => i.id === btn.dataset.itemId);
    if (item?.text?.trim() && !await confirmDelete('Excluir este campo preenchido? O conteúdo será removido.')) return;
    checkpoint(); state.sections[btn.dataset.removeItem] = list.filter(i => i.id !== btn.dataset.itemId); renderEditor(); scheduleSave();
  });
  $$('[data-section-input]').forEach(input => input.oninput = () => {
    const item = state.sections[input.dataset.sectionInput].find(i => i.id === input.dataset.itemId); if (item) item.text = input.value; scheduleSave(); renderHeader();
  });
  $$('.repeatable-item[draggable="true"]').forEach(item => {
    item.ondragstart = () => draggedRepeatable = { section:item.dataset.section, id:item.dataset.itemId };
    item.ondragover = event => event.preventDefault();
    item.ondrop = event => { event.preventDefault(); if (!draggedRepeatable || draggedRepeatable.section !== item.dataset.section) return; reorderById(state.sections[item.dataset.section], draggedRepeatable.id, item.dataset.itemId); checkpointAfterReorder(); renderEditor(); };
  });
  $$('[data-custom-section-title]').forEach(input => input.oninput = () => { const s=state.sections.custom.find(x=>x.id===input.dataset.customSectionTitle); if(s)s.title=input.value;scheduleSave(); });
  $$('[data-add-custom-item]').forEach(btn => btn.onclick = () => { checkpoint(); const s=state.sections.custom.find(x=>x.id===btn.dataset.addCustomItem);s.items.push({id:uid('field'),label:'Novo campo',value:'',type:'text'});renderEditor();scheduleSave(); });
  $$('[data-remove-custom-section]').forEach(btn => btn.onclick = async () => { if(!await confirmDelete('Excluir esta seção personalizada e todos os campos?'))return;checkpoint();state.sections.custom=state.sections.custom.filter(s=>s.id!==btn.dataset.removeCustomSection);renderEditor();scheduleSave(); });
  $$('[data-custom-label]').forEach(input => input.oninput = () => updateCustomField(input.dataset.customLabel,'label',input.value));
  $$('[data-custom-value]').forEach(input => input.oninput = () => updateCustomField(input.dataset.customValue,'value',input.value));
  $$('[data-remove-custom-item]').forEach(btn => btn.onclick = async () => { const [sid,fid]=btn.dataset.removeCustomItem.split(':');const s=state.sections.custom.find(x=>x.id===sid);const field=s?.items.find(x=>x.id===fid);if(field?.value && !await confirmDelete('Excluir campo preenchido?'))return;checkpoint();s.items=s.items.filter(x=>x.id!==fid);renderEditor();scheduleSave(); });
}

function updateCustomField(key, prop, value) { const [sid,fid]=key.split(':');const s=state.sections.custom.find(x=>x.id===sid);const f=s?.items.find(x=>x.id===fid);if(f)f[prop]=value;scheduleSave(); }
function checkpointAfterReorder(){ checkpoint(); scheduleSave(); }
function reorderById(array, fromId, toId){const from=array.findIndex(x=>x.id===fromId),to=array.findIndex(x=>x.id===toId);if(from<0||to<0||from===to)return;const [item]=array.splice(from,1);array.splice(to,0,item);}

function renderRoles() {
  $('#rolesBody').innerHTML = state.roles.map(role => `<tr data-role-id="${role.id}"><td><input value="${escapeHtml(role.role)}" data-role-field="role"></td><td><textarea data-role-field="responsibility">${escapeHtml(role.responsibility)}</textarea></td><td><select data-role-field="canContain"><option value="false" ${!role.canContain?'selected':''}>Não</option><option value="true" ${role.canContain?'selected':''}>Sim</option></select></td><td><input value="${escapeHtml(role.channel)}" data-role-field="channel"></td><td><button class="icon-button" data-remove-role="${role.id}">−</button></td></tr>`).join('');
  $$('[data-role-field]').forEach(input => input.oninput = () => { const role=state.roles.find(r=>r.id===input.closest('tr').dataset.roleId);role[input.dataset.roleField]=input.dataset.roleField==='canContain'?input.value==='true':input.value;scheduleSave(); });
  $$('[data-remove-role]').forEach(btn => btn.onclick = () => {checkpoint();state.roles=state.roles.filter(r=>r.id!==btn.dataset.removeRole);renderRoles();scheduleSave();});
}

function renderSeverity() {
  $('#severityBody').innerHTML = state.severityMatrix.map(row => `<tr data-sev-id="${row.id}">${['confidence','impact','criticality','scope','result'].map(k=>`<td><input data-sev-field="${k}" value="${escapeHtml(row[k]||'')}"></td>`).join('')}<td><button class="icon-button" data-remove-sev="${row.id}">−</button></td></tr>`).join('');
  $$('[data-sev-field]').forEach(input=>input.oninput=()=>{const r=state.severityMatrix.find(x=>x.id===input.closest('tr').dataset.sevId);r[input.dataset.sevField]=input.value;scheduleSave();});
  $$('[data-remove-sev]').forEach(btn=>btn.onclick=()=>{checkpoint();state.severityMatrix=state.severityMatrix.filter(x=>x.id!==btn.dataset.removeSev);renderSeverity();scheduleSave();});
}

function renderPalette(filter='') {
  const types = paletteTypes.filter(type => (NODE_LABELS[type] || type).toLowerCase().includes(filter.toLowerCase()));
  $('#paletteList').innerHTML = types.map(type => `<button class="palette-item" draggable="true" data-palette-type="${type}"><span class="node-type-dot ${type}"></span>${escapeHtml(NODE_LABELS[type] || type)}</button>`).join('');
  $$('[data-palette-type]').forEach(btn => {
    btn.onclick = () => addNodeAtViewportCenter(btn.dataset.paletteType);
    btn.ondragstart = event => event.dataTransfer.setData('application/x-node-type', btn.dataset.paletteType);
  });
}

function addNodeAtViewportCenter(type) {
  const viewport = $('#workflowViewport');
  if (!viewport || getComputedStyle(viewport).display === 'none') {
    return addNode(type, 420 + Math.random() * 160, 260 + Math.random() * 160);
  }
  const zoom = state.preferences.zoom || 1;
  const x = Math.max(20, (viewport.scrollLeft + viewport.clientWidth * .5) / zoom - 110);
  const y = Math.max(20, (viewport.scrollTop + viewport.clientHeight * .45) / zoom - 60);
  return addNode(type, Math.round(x / 12) * 12, Math.round(y / 12) * 12);
}

function addNode(type,x,y,title) {
  checkpoint();
  const node = createBaseNode(type, Math.max(20,x), Math.max(20,y), title);
  if (type === 'containment') { node.approvalRequired = true; node.rollback = 'Definir rollback antes de homologar.'; }
  state.nodes.push(node); selected={kind:'node',id:node.id}; renderWorkflow(); scheduleSave();
  return node;
}

function renderWorkflow() {
  if (!$('#nodesLayer')) return;
  renderPalette($('#paletteSearch')?.value || '');
  const layer = $('#nodesLayer');
  layer.innerHTML = '';
  $('#workflowCanvas').style.transform = `scale(${state.preferences.zoom})`;
  $('#zoomLabel').textContent = `${Math.round(state.preferences.zoom*100)}%`;
  for (const node of state.nodes) layer.appendChild(createNodeElement(node));
  $('#nodeCount').textContent = state.nodes.length;
  $('#edgeCount').textContent = state.edges.length;
  updateWorkflowSelectionControls();
  renderEdges();
  renderInspector();
}

function updateWorkflowSelectionControls(){
  const btn=$('#deleteWorkflowSelectionBtn');
  if(!btn)return;
  if(connecting){
    btn.hidden=false;
    btn.textContent='Cancelar seta';
    btn.title='Cancelar seta em criação';
    btn.setAttribute('aria-label','Cancelar seta em criação');
    $('#canvasHint').textContent='Criando seta: solte em um ponto de entrada ou cancele.';
    return;
  }
  btn.hidden=!selected;
  if(!selected){
    $('#canvasHint').textContent='Nenhum item selecionado';
    return;
  }
  const label=selected.kind==='edge'?'Excluir seta':'Excluir bloco';
  btn.textContent=label;
  btn.title=label;
  btn.setAttribute('aria-label',label);
  $('#canvasHint').textContent=selected.kind==='edge'?'Seta selecionada':'Bloco selecionado';
}

function nodeHeight(node){return 116 + Math.max(1,node.outputs.length)*24;}
function outputY(node, outputId){const index=Math.max(0,node.outputs.findIndex(o=>o.id===outputId));return node.y+102+index*24+12;}

function createNodeElement(node) {
  const el=document.createElement('article');
  el.className=`workflow-node ${node.type}${selected?.kind==='node'&&selected.id===node.id?' selected':''}`;
  el.dataset.nodeId=node.id; el.style.left=`${node.x}px`;el.style.top=`${node.y}px`;el.style.width=`${node.width}px`;
  el.innerHTML=`<div class="handle target" data-target-node="${node.id}" data-target-handle="input" title="Entrada"></div>
    <div class="node-header"><span class="node-type-dot ${node.type}"></span><b>${escapeHtml(node.title)}</b><button class="node-menu" data-delete-node="${node.id}" title="Excluir">×</button></div>
    <div class="node-body"><p>${escapeHtml(node.description || NODE_LABELS[node.type] || '')}</p></div>
    <div class="outputs-list">${node.outputs.map(output=>`<div class="output-row"><span>${escapeHtml(output.label)}</span><div class="handle source" data-source-node="${node.id}" data-source-handle="${output.id}" title="Arraste para conectar"></div></div>`).join('')}</div>
    <div class="node-footer"><small>${escapeHtml(node.owner || node.tool || 'Sem responsável')}</small>${node.type!=='end'?`<button class="quick-add" data-quick-add="${node.id}">+ próximo</button>`:''}</div>`;
  el.onclick = event => { if(event.target.closest('.handle,.node-menu,.quick-add'))return;selected={kind:'node',id:node.id};renderWorkflow(); };
  $('.node-header',el).onpointerdown = event => startNodeDrag(event,node);
  $$('[data-source-node]',el).forEach(handle=>handle.onpointerdown=event=>startConnection(event,handle));
  $$('[data-target-node]',el).forEach(handle=>handle.onpointerup=event=>finishConnection(event,handle));
  const deleteBtn=$('[data-delete-node]',el);
  deleteBtn.onpointerdown=event=>event.stopPropagation();
  deleteBtn.onclick=event=>{event.stopPropagation();deleteNode(node.id);};
  const quick=$('[data-quick-add]',el); if(quick)quick.onclick=()=>quickAddNode(node);
  return el;
}

function canvasPoint(clientX,clientY){const rect=$('#workflowCanvas').getBoundingClientRect();return{x:(clientX-rect.left)/state.preferences.zoom,y:(clientY-rect.top)/state.preferences.zoom};}
function startNodeDrag(event,node){if(event.button!==0&&event.pointerType!=='touch')return;event.preventDefault();checkpoint();const p=canvasPoint(event.clientX,event.clientY);draggingNode={id:node.id,dx:p.x-node.x,dy:p.y-node.y};event.currentTarget.setPointerCapture?.(event.pointerId);}
function startConnection(event,handle){event.preventDefault();event.stopPropagation();selected=null;const node=state.nodes.find(n=>n.id===handle.dataset.sourceNode);const p={x:node.x+node.width,y:outputY(node,handle.dataset.sourceHandle)};connecting={source:node.id,sourceHandle:handle.dataset.sourceHandle,start:p,current:p};handle.setPointerCapture?.(event.pointerId);updatePreviewEdge();updateWorkflowSelectionControls();}
function finishConnection(event,handle){if(!connecting)return;event.stopPropagation();if(connecting.source===handle.dataset.targetNode){toast('Um bloco não pode ser conectado a ele mesmo neste modo.');cancelConnection();return;}checkpoint();state.edges.push({id:uid('edge'),source:connecting.source,sourceHandle:connecting.sourceHandle,target:handle.dataset.targetNode,targetHandle:handle.dataset.targetHandle,label:outputLabel(connecting.source,connecting.sourceHandle),condition:'',type:'smooth',animated:false});connecting=null;renderWorkflow();scheduleSave();toast('Conexão criada.');}
function outputLabel(nodeId,handleId){return state.nodes.find(n=>n.id===nodeId)?.outputs.find(o=>o.id===handleId)?.label || 'Próximo';}
function cancelConnection(){if(!connecting)return;connecting=null;updatePreviewEdge();updateWorkflowSelectionControls();toast('Criação da seta cancelada.');}
function updatePreviewEdge(){const path=$('#previewEdge');if(!connecting){path.hidden=true;path.setAttribute('d','');return;}path.hidden=false;path.setAttribute('d',edgePath(connecting.start.x,connecting.start.y,connecting.current.x,connecting.current.y));}

function startGlobalPointerHandlers(){
  window.addEventListener('pointermove',event=>{
    if(draggingNode){event.preventDefault();const node=state.nodes.find(n=>n.id===draggingNode.id);if(node){const p=canvasPoint(event.clientX,event.clientY);node.x=Math.max(0,Math.round((p.x-draggingNode.dx)/12)*12);node.y=Math.max(0,Math.round((p.y-draggingNode.dy)/12)*12);const el=$(`[data-node-id="${node.id}"]`);if(el){el.style.left=`${node.x}px`;el.style.top=`${node.y}px`;}renderEdges();}}
    if(connecting){event.preventDefault();connecting.current=canvasPoint(event.clientX,event.clientY);updatePreviewEdge();}
  });
  window.addEventListener('pointerup',event=>{
    if(draggingNode){draggingNode=null;scheduleSave();}
    if(connecting && !event.target.closest?.('[data-target-node]'))cancelConnection();
  });
  window.addEventListener('pointercancel',()=>cancelConnection());
  window.addEventListener('blur',()=>cancelConnection());
}

function edgePath(sx,sy,tx,ty){const bend=Math.max(70,Math.abs(tx-sx)*.45);return `M ${sx} ${sy} C ${sx+bend} ${sy}, ${tx-bend} ${ty}, ${tx} ${ty}`;}
function renderEdges(){
  const group=$('#edgesGroup');if(!group)return;group.innerHTML='';
  for(const edge of state.edges){const source=state.nodes.find(n=>n.id===edge.source),target=state.nodes.find(n=>n.id===edge.target);if(!source||!target)continue;const sx=source.x+source.width,sy=outputY(source,edge.sourceHandle),tx=target.x,ty=target.y+nodeHeight(target)/2;const d=edgePath(sx,sy,tx,ty);const path=document.createElementNS(SVG_NS,'path');path.setAttribute('d',d);path.setAttribute('class',`edge${selected?.kind==='edge'&&selected.id===edge.id?' selected':''}`);path.dataset.edgeId=edge.id;path.style.pointerEvents='stroke';path.onclick=event=>{event.stopPropagation();selected={kind:'edge',id:edge.id};renderWorkflow();};group.appendChild(path);
    const mx=(sx+tx)/2,my=(sy+ty)/2;const text=String(edge.label||'Próximo');const width=Math.max(42,text.length*7+18);const rect=document.createElementNS(SVG_NS,'rect');rect.setAttribute('x',mx-width/2);rect.setAttribute('y',my-13);rect.setAttribute('width',width);rect.setAttribute('height',23);rect.setAttribute('rx',8);rect.setAttribute('class','edge-label-bg');rect.dataset.edgeId=edge.id;rect.onclick=path.onclick;group.appendChild(rect);const label=document.createElementNS(SVG_NS,'text');label.setAttribute('x',mx);label.setAttribute('y',my+3);label.setAttribute('text-anchor','middle');label.setAttribute('class','edge-label');label.textContent=text;label.dataset.edgeId=edge.id;label.onclick=path.onclick;group.appendChild(label);
  }
}

async function deleteNode(id){const connected=state.edges.filter(e=>e.source===id||e.target===id).length;if(!await confirmDelete(`Excluir este bloco${connected?` e ${connected} conexão(ões)`:''}?`))return;checkpoint();state.nodes=state.nodes.filter(n=>n.id!==id);state.edges=state.edges.filter(e=>e.source!==id&&e.target!==id);selected=null;renderWorkflow();scheduleSave();}
function deleteEdge(id){checkpoint();state.edges=state.edges.filter(e=>e.id!==id);selected=null;renderWorkflow();scheduleSave();toast('Seta excluída.');}
function quickAddNode(source){const node=addNode('action',source.x+source.width+150,source.y, 'Nova etapa');const out=source.outputs[0] || {id:uid('out'),label:'Próximo'};if(!source.outputs.length)source.outputs.push(out);state.edges.push({id:uid('edge'),source:source.id,sourceHandle:out.id,target:node.id,targetHandle:'input',label:out.label,condition:'',type:'smooth',animated:false});renderWorkflow();scheduleSave();}

function renderInspector(){const root=$('#inspectorContent');if(!selected){root.innerHTML='<div class="empty-state"><div class="empty-icon">⌁</div><p>Selecione um bloco ou uma seta.</p></div>';return;}if(selected.kind==='node'){const node=state.nodes.find(n=>n.id===selected.id);if(!node){selected=null;return renderInspector();}root.innerHTML=nodeInspectorHtml(node);bindNodeInspector(node);}else{const edge=state.edges.find(e=>e.id===selected.id);if(!edge){selected=null;return renderInspector();}root.innerHTML=edgeInspectorHtml(edge);bindEdgeInspector(edge);}}

function nodeInspectorHtml(node){return `<div class="inspector-form"><span class="badge">${escapeHtml(NODE_LABELS[node.type]||node.type)}</span><label>Título<input data-node-field="title" value="${escapeHtml(node.title)}"></label><label>Descrição<textarea rows="4" data-node-field="description">${escapeHtml(node.description)}</textarea></label><label>Responsável<input data-node-field="owner" value="${escapeHtml(node.owner)}"></label><label>Ferramenta<input data-node-field="tool" value="${escapeHtml(node.tool)}"></label><label>Evidência esperada<textarea data-node-field="evidence">${escapeHtml(node.evidence)}</textarea></label><label>SLA<input data-node-field="sla" value="${escapeHtml(node.sla)}"></label><label><span>Aprovação obrigatória</span><select data-node-field="approvalRequired"><option value="false" ${!node.approvalRequired?'selected':''}>Não</option><option value="true" ${node.approvalRequired?'selected':''}>Sim</option></select></label><label>Rollback<textarea rows="3" data-node-field="rollback">${escapeHtml(node.rollback)}</textarea></label><h4>Saídas</h4><div class="inspector-list">${node.outputs.map(output=>`<div class="inspector-list-item" data-output-id="${output.id}"><div><input data-output-field="label" value="${escapeHtml(output.label)}"><input data-output-field="condition" value="${escapeHtml(output.condition)}" placeholder="Condição"></div><button class="icon-button" data-remove-output="${output.id}">−</button></div>`).join('')}</div><button class="button secondary" id="addOutputBtn">+ Adicionar saída</button><button class="button secondary" id="addNodeFieldBtn">+ Campo personalizado</button>${node.customFields.map(field=>`<div class="inspector-list-item" data-node-custom="${field.id}"><div><input data-custom-field="label" value="${escapeHtml(field.label)}"><input data-custom-field="value" value="${escapeHtml(field.value)}"></div><button class="icon-button" data-remove-node-custom="${field.id}">−</button></div>`).join('')}<button class="button danger" id="deleteSelectedNode">Excluir bloco</button></div>`;}
function bindNodeInspector(node){
  $$('[data-node-field]',$('#inspectorContent')).forEach(input=>input.oninput=()=>{const value=input.dataset.nodeField==='approvalRequired'?input.value==='true':input.value;node[input.dataset.nodeField]=value;if(input.dataset.nodeField==='title')renderWorkflow();else{scheduleSave();renderHeader();}});
  $$('[data-output-field]',$('#inspectorContent')).forEach(input=>input.oninput=()=>{const o=node.outputs.find(x=>x.id===input.closest('[data-output-id]').dataset.outputId);o[input.dataset.outputField]=input.value;if(input.dataset.outputField==='label')state.edges.filter(e=>e.source===node.id&&e.sourceHandle===o.id).forEach(e=>e.label=input.value);renderWorkflow();scheduleSave();});
  $$('[data-remove-output]',$('#inspectorContent')).forEach(btn=>btn.onclick=async()=>{const related=state.edges.filter(e=>e.source===node.id&&e.sourceHandle===btn.dataset.removeOutput);if(related.length&&!await confirmDelete(`Esta saída possui ${related.length} conexão(ões). Remover saída e conexões?`))return;checkpoint();node.outputs=node.outputs.filter(o=>o.id!==btn.dataset.removeOutput);state.edges=state.edges.filter(e=>!(e.source===node.id&&e.sourceHandle===btn.dataset.removeOutput));renderWorkflow();scheduleSave();});
  $('#addOutputBtn').onclick=()=>{checkpoint();node.outputs.push({id:uid('out'),label:'Nova saída',condition:''});renderWorkflow();scheduleSave();};
  $('#addNodeFieldBtn').onclick=()=>{checkpoint();node.customFields.push({id:uid('field'),label:'Novo campo',value:'',type:'text'});renderInspector();scheduleSave();};
  $$('[data-custom-field]',$('#inspectorContent')).forEach(input=>input.oninput=()=>{const f=node.customFields.find(x=>x.id===input.closest('[data-node-custom]').dataset.nodeCustom);f[input.dataset.customField]=input.value;scheduleSave();});
  $$('[data-remove-node-custom]',$('#inspectorContent')).forEach(btn=>btn.onclick=()=>{checkpoint();node.customFields=node.customFields.filter(f=>f.id!==btn.dataset.removeNodeCustom);renderInspector();scheduleSave();});
  $('#deleteSelectedNode').onclick=()=>deleteNode(node.id);
}

function edgeInspectorHtml(edge){const nodeOptions=state.nodes.map(n=>`<option value="${n.id}">${escapeHtml(n.title)}</option>`).join('');const source=state.nodes.find(n=>n.id===edge.source);return `<div class="inspector-form"><span class="badge">Conexão</span><label>Origem<select data-edge-field="source">${nodeOptions}</select></label><label>Saída<select data-edge-field="sourceHandle">${(source?.outputs||[]).map(o=>`<option value="${o.id}">${escapeHtml(o.label)}</option>`).join('')}</select></label><label>Destino<select data-edge-field="target">${nodeOptions}</select></label><label>Rótulo<input data-edge-field="label" value="${escapeHtml(edge.label)}"></label><label>Condição<textarea data-edge-field="condition">${escapeHtml(edge.condition)}</textarea></label><label>Estilo<select data-edge-field="type"><option value="smooth">Curva suave</option><option value="straight">Reta</option></select></label><label>Animada<select data-edge-field="animated"><option value="false">Não</option><option value="true">Sim</option></select></label><button class="button secondary" id="reverseEdgeBtn">Inverter direção</button><button class="button danger" id="deleteEdgeBtn">Excluir seta</button></div>`;}
function bindEdgeInspector(edge){
  const root=$('#inspectorContent');$('[data-edge-field="source"]',root).value=edge.source;$('[data-edge-field="target"]',root).value=edge.target;$('[data-edge-field="sourceHandle"]',root).value=edge.sourceHandle;$('[data-edge-field="type"]',root).value=edge.type||'smooth';$('[data-edge-field="animated"]',root).value=String(!!edge.animated);
  $$('[data-edge-field]',root).forEach(input=>input.onchange=()=>{checkpoint();const field=input.dataset.edgeField;edge[field]=field==='animated'?input.value==='true':input.value;if(field==='source'){const node=state.nodes.find(n=>n.id===edge.source);edge.sourceHandle=node?.outputs[0]?.id||'';}renderWorkflow();scheduleSave();});
  $('#reverseEdgeBtn').onclick=()=>{checkpoint();const oldSource=edge.source;edge.source=edge.target;edge.target=oldSource;const newSource=state.nodes.find(n=>n.id===edge.source);edge.sourceHandle=newSource?.outputs[0]?.id||'';renderWorkflow();scheduleSave();};
  $('#deleteEdgeBtn').onclick=()=>deleteEdge(edge.id);
}

function autoLayout(){checkpoint();const starts=state.nodes.filter(n=>n.type==='start');const order=[];const seen=new Set();const queue=[...starts];while(queue.length){const n=queue.shift();if(!n||seen.has(n.id))continue;seen.add(n.id);order.push(n);state.edges.filter(e=>e.source===n.id).forEach(e=>queue.push(state.nodes.find(x=>x.id===e.target)));}state.nodes.filter(n=>!seen.has(n.id)).forEach(n=>order.push(n));order.forEach((n,i)=>{n.x=70+(i%5)*300;n.y=100+Math.floor(i/5)*260;});renderWorkflow();scheduleSave();}
function fitView(){const viewport=$('#workflowViewport');if(!state.nodes.length)return;const maxX=Math.max(...state.nodes.map(n=>n.x+n.width))+100,maxY=Math.max(...state.nodes.map(n=>n.y+nodeHeight(n)))+100;const zoom=Math.max(.4,Math.min(1.2,Math.min(viewport.clientWidth/maxX,viewport.clientHeight/maxY)));state.preferences.zoom=zoom;renderWorkflow();viewport.scrollTo({left:0,top:0,behavior:'smooth'});scheduleSave();}

function renderMatrix(){
  const filter=($('#matrixSearch')?.value||'').toLowerCase();
  $('#matrixHead').innerHTML=`<tr><th>#</th>${state.matrixColumns.map(c=>`<th class="${matrixColumnClass(c)}"><div class="column-heading"><input value="${escapeHtml(c.label)}" data-column-label="${c.id}" aria-label="Nome da coluna ${escapeHtml(c.label)}"><button class="column-delete" data-remove-column="${c.id}" title="Excluir coluna" aria-label="Excluir coluna ${escapeHtml(c.label)}">−</button></div></th>`).join('')}<th>Ações</th></tr>`;
  const rows=state.matrixRows.filter(row=>!filter||Object.values(row).some(v=>String(v).toLowerCase().includes(filter)));
  $('#matrixBody').innerHTML=rows.map((row,index)=>`<tr draggable="true" data-row-id="${row.id}"><td><span class="drag-handle" title="Arrastar linha">⠿ ${index+1}</span></td>${state.matrixColumns.map(c=>`<td class="${matrixColumnClass(c)}">${matrixCellHtml(c,row)}</td>`).join('')}<td><div class="row-actions"><button class="icon-button" data-duplicate-row="${row.id}" title="Duplicar linha" aria-label="Duplicar linha ${index+1}">⧉</button><button class="icon-button" data-remove-row="${row.id}" title="Excluir linha" aria-label="Excluir linha ${index+1}">−</button></div></td></tr>`).join('');
  $$('[data-column-label]').forEach(input=>input.oninput=()=>{const c=state.matrixColumns.find(x=>x.id===input.dataset.columnLabel);c.label=input.value;scheduleSave();});
  $$('[data-remove-column]').forEach(btn=>btn.onclick=()=>removeColumn(btn.dataset.removeColumn));
  $$('[data-cell]').forEach(input=>input.oninput=()=>{const row=state.matrixRows.find(r=>r.id===input.closest('tr').dataset.rowId);row[input.dataset.cell]=input.value;autosizeMatrixField(input);scheduleSave();});
  requestAnimationFrame(()=>$$('.spreadsheet-table textarea.matrix-field').forEach(autosizeMatrixField));
  $$('[data-remove-row]').forEach(btn=>btn.onclick=()=>{checkpoint();state.matrixRows=state.matrixRows.filter(r=>r.id!==btn.dataset.removeRow);renderMatrix();scheduleSave();});
  $$('[data-duplicate-row]').forEach(btn=>btn.onclick=()=>{checkpoint();const r=state.matrixRows.find(x=>x.id===btn.dataset.duplicateRow);state.matrixRows.splice(state.matrixRows.indexOf(r)+1,0,{...deepClone(r),id:uid('row')});renderMatrix();scheduleSave();});
  $$('#matrixBody tr[draggable]').forEach(tr=>{tr.ondragstart=()=>draggedMatrixRow=tr.dataset.rowId;tr.ondragover=e=>e.preventDefault();tr.ondrop=e=>{e.preventDefault();checkpoint();reorderById(state.matrixRows,draggedMatrixRow,tr.dataset.rowId);renderMatrix();scheduleSave();};});
}
function matrixColumnClass(column){return `col-${['phase','title','owner','tool','input','output','approval','rollback','sla'].includes(column.key)?column.key:'custom'}`;}
function matrixCellHtml(column,row){
  const value=escapeHtml(row[column.key]||'');
  const label=escapeHtml(column.label);
  const longFields=['title','input','output','rollback'];
  return longFields.includes(column.key)||column.custom
    ? `<textarea class="matrix-field" rows="1" data-cell="${column.key}" aria-label="${label}">${value}</textarea>`
    : `<input class="matrix-field" data-cell="${column.key}" value="${value}" aria-label="${label}">`;
}
function autosizeMatrixField(field){
  if(field?.tagName!=='TEXTAREA')return;
  field.style.height='auto';
  field.style.height=`${Math.max(38,field.scrollHeight+2)}px`;
}
async function removeColumn(id){const col=state.matrixColumns.find(c=>c.id===id);const used=state.matrixRows.some(r=>String(r[col.key]||'').trim());if(used&&!await confirmDelete(`A coluna “${col.label}” contém dados. Excluir mesmo assim?`))return;checkpoint();state.matrixColumns=state.matrixColumns.filter(c=>c.id!==id);state.matrixRows.forEach(r=>delete r[col.key]);renderMatrix();scheduleSave();}

function renderTimeline(){
  $('#timelineList').innerHTML=state.timeline.map((event,index)=>`<article class="panel timeline-card" draggable="true" data-time-id="${event.id}"><div><span class="drag-handle">⠿</span><input value="${escapeHtml(event.offset)}" data-time-field="offset" aria-label="Tempo"></div><div class="timeline-fields"><label>Fase<input value="${escapeHtml(event.phase)}" data-time-field="phase"></label><label>Responsável<input value="${escapeHtml(event.owner)}" data-time-field="owner"></label><label>Status<select data-time-field="status">${['Pendente','Em andamento','Concluído','Bloqueado'].map(s=>`<option ${s===event.status?'selected':''}>${s}</option>`).join('')}</select></label><label class="wide">Ação<textarea data-time-field="action">${escapeHtml(event.action)}</textarea></label><label class="wide">Evidência<textarea data-time-field="evidence">${escapeHtml(event.evidence||'')}</textarea></label><label>Duração (min)<input type="number" min="0" value="${event.duration||0}" data-time-field="duration"></label></div><button class="icon-button" data-remove-time="${event.id}">−</button></article>`).join('');
  $$('[data-time-field]').forEach(input=>input.oninput=()=>{const e=state.timeline.find(x=>x.id===input.closest('[data-time-id]').dataset.timeId);e[input.dataset.timeField]=input.type==='number'?Number(input.value):input.value;scheduleSave();});
  $$('[data-remove-time]').forEach(btn=>btn.onclick=()=>{checkpoint();state.timeline=state.timeline.filter(e=>e.id!==btn.dataset.removeTime);renderTimeline();scheduleSave();});
  $$('#timelineList [draggable]').forEach(card=>{card.ondragstart=()=>draggedTimeline=card.dataset.timeId;card.ondragover=e=>e.preventDefault();card.ondrop=e=>{e.preventDefault();checkpoint();reorderById(state.timeline,draggedTimeline,card.dataset.timeId);renderTimeline();scheduleSave();};});
}

function renderEvidenceTabs(){renderEvidence();renderIocs();renderAssets();renderRunbooks();}
function renderEvidence(){
  $('#evidenceList').innerHTML=state.evidence.map(item=>dataCard('evidence',item,[['name','Nome'],['source','Fonte'],['format','Formato'],['preservation','Preservação'],['retention','Retenção'],['hash','Hash']],`<label>Obrigatória<select data-card-field="required"><option value="true" ${item.required?'selected':''}>Sim</option><option value="false" ${!item.required?'selected':''}>Não</option></select></label>`)).join('');bindCards('evidence');
}
function renderIocs(){ $('#iocList').innerHTML=state.iocs.map(item=>dataCard('ioc',item,[['type','Tipo'],['value','Valor'],['source','Fonte'],['confidence','Confiança']],`<label class="wide">Tags<input data-card-field="tags" value="${escapeHtml((item.tags||[]).join(', '))}"></label>`)).join('');bindCards('ioc'); }
function renderAssets(){ $('#assetList').innerHTML=state.assets.map(item=>dataCard('asset',item,[['name','Nome'],['ip','IP'],['type','Tipo'],['criticality','Criticidade'],['owner','Responsável'],['environment','Ambiente']])).join('');bindCards('asset'); }
function renderRunbooks(){ $('#runbookList').innerHTML=state.runbooks.map(item=>dataCard('runbook',item,[['title','Título'],['objective','Objetivo'],['prerequisites','Pré-requisitos'],['validation','Validação'],['rollback','Rollback']])).join('');bindCards('runbook'); }
function dataCard(kind,item,fields,extra=''){return `<article class="panel data-card" data-card-kind="${kind}" data-card-id="${item.id}"><button class="icon-button card-delete" data-delete-card title="Excluir">−</button><h3>${escapeHtml(item.name||item.title||item.value||'Novo item')}</h3><div class="data-card-grid">${fields.map(([key,label],index)=>`<label class="${index>1?'':'wide'}">${label}${['objective','prerequisites','validation','rollback','preservation'].includes(key)?`<textarea data-card-field="${key}">${escapeHtml(item[key]||'')}</textarea>`:`<input data-card-field="${key}" value="${escapeHtml(item[key]||'')}">`}</label>`).join('')}${extra}</div></article>`;}
function cardArray(kind){return kind==='evidence'?state.evidence:kind==='ioc'?state.iocs:kind==='asset'?state.assets:state.runbooks;}
function bindCards(kind){
  $$(`[data-card-kind="${kind}"]`).forEach(card=>{const item=cardArray(kind).find(x=>x.id===card.dataset.cardId);$$('[data-card-field]',card).forEach(input=>input.oninput=()=>{let value=input.dataset.cardField==='required'?input.value==='true':input.value;if(input.dataset.cardField==='tags')value=input.value.split(',').map(x=>x.trim()).filter(Boolean);item[input.dataset.cardField]=value;scheduleSave();});$('[data-delete-card]',card).onclick=()=>{checkpoint();const arr=cardArray(kind);arr.splice(arr.findIndex(x=>x.id===item.id),1);renderEvidenceTabs();scheduleSave();};});
}

function renderTemplates(){const filter=($('#templateSearch')?.value||'').toLowerCase();$('#templateGrid').innerHTML=templates.filter(t=>`${t.title} ${t.objective} ${t.category}`.toLowerCase().includes(filter)).map(t=>`<article class="panel template-card"><div class="template-meta"><span class="badge">${escapeHtml(t.category)}</span><span class="badge">${escapeHtml(t.severity)}</span></div><h3>${escapeHtml(t.title)}</h3><p>${escapeHtml(t.objective)}</p><button class="button primary" data-apply-template="${t.id}">Usar template</button></article>`).join('');$$('[data-apply-template]').forEach(btn=>btn.onclick=async()=>{if(!await confirmDelete('Aplicar este template substituirá o playbook ativo. Continuar?'))return;checkpoint();state=applyTemplate(btn.dataset.applyTemplate);selected=null;renderAll();scheduleSave();setView('editor');toast('Template aplicado.');});}

function renderQuality(){const result=validateState(state);$('#qualityScore').textContent=result.score;$('#qualityMaturity').textContent=result.maturity;$('#qualitySummary').textContent=result.issues.length?`${result.issues.length} ponto(s) precisam de atenção antes da homologação.`:'O playbook atende aos controles verificados.';const counts={error:0,warning:0,info:0};result.issues.forEach(i=>counts[i.level]++);$('#qualityCounts').innerHTML=Object.entries(counts).map(([k,v])=>`<div class="quality-count"><strong>${v}</strong><span>${k==='error'?'Erros':k==='warning'?'Avisos':'Informações'}</span></div>`).join('');$('#qualityIssues').innerHTML=result.issues.map(i=>`<article class="panel quality-item ${i.level}"><div class="quality-icon">${i.level==='error'?'!':i.level==='warning'?'△':'i'}</div><div><h4>${escapeHtml(i.code)}</h4><p>${escapeHtml(i.message)}</p></div></article>`).join('')||'<article class="panel quality-item"><div class="quality-icon">✓</div><div><h4>Sem pendências</h4><p>O playbook passou pelas validações atuais.</p></div></article>';renderHeader();}

function renderTabletop(){
  const t=state.tabletop;const current=state.nodes.find(n=>n.id===t.currentNodeId)||state.nodes.find(n=>n.type==='start');if(current)t.currentNodeId=current.id;
  $('#tabletopTimer').textContent=formatDuration(t.elapsedSeconds||0);$('#startTabletopBtn').textContent=t.running?'Pausar':'Iniciar';
  $('#tabletopCurrent').innerHTML=current?`<span class="badge">${escapeHtml(NODE_LABELS[current.type]||current.type)}</span><h3>${escapeHtml(current.title)}</h3><p>${escapeHtml(current.description||'Execute esta etapa e registre a evidência produzida.')}</p><div class="data-card-grid"><label>Responsável<input value="${escapeHtml(current.owner||'Não definido')}" disabled></label><label>SLA<input value="${escapeHtml(current.sla||'Não definido')}" disabled></label><label class="wide">Evidência<textarea disabled>${escapeHtml(current.evidence||'Não definida')}</textarea></label></div>`:'<div class="empty-state">Fluxo sem bloco inicial.</div>';
  const paths=current?state.edges.filter(e=>e.source===current.id):[];$('#tabletopPaths').innerHTML=paths.map(e=>`<button class="button primary" data-tabletop-edge="${e.id}">${escapeHtml(e.label||'Próximo')} →</button>`).join('')+(current?.type==='end'?'<span class="badge success">Fluxo encerrado</span>':'');$$('[data-tabletop-edge]').forEach(btn=>btn.onclick=()=>{checkpoint();const edge=state.edges.find(e=>e.id===btn.dataset.tabletopEdge);state.tabletop.currentNodeId=edge.target;state.tabletop.notes.push({id:uid('note'),time:new Date().toISOString(),text:`Caminho escolhido: ${edge.label}`});renderTabletop();scheduleSave();});
  $('#tabletopNotes').innerHTML=(t.notes||[]).map(note=>`<div class="note-item"><small>${new Date(note.time).toLocaleString('pt-BR')}</small><textarea data-tabletop-note="${note.id}">${escapeHtml(note.text)}</textarea><button class="icon-button" data-remove-tabletop-note="${note.id}">−</button></div>`).join('')||'<div class="empty-state">Nenhuma nota registrada.</div>';$$('[data-tabletop-note]').forEach(input=>input.oninput=()=>{const n=t.notes.find(x=>x.id===input.dataset.tabletopNote);n.text=input.value;scheduleSave();});$$('[data-remove-tabletop-note]').forEach(btn=>btn.onclick=()=>{t.notes=t.notes.filter(n=>n.id!==btn.dataset.removeTabletopNote);renderTabletop();scheduleSave();});
}
function formatDuration(seconds){const h=Math.floor(seconds/3600),m=Math.floor((seconds%3600)/60),s=seconds%60;return [h,m,s].map(n=>String(n).padStart(2,'0')).join(':');}
function toggleTabletop(){state.tabletop.running=!state.tabletop.running;if(state.tabletop.running){state.tabletop.startedAt=state.tabletop.startedAt||new Date().toISOString();clearInterval(tabletopInterval);tabletopInterval=setInterval(()=>{state.tabletop.elapsedSeconds=(state.tabletop.elapsedSeconds||0)+1;$('#tabletopTimer').textContent=formatDuration(state.tabletop.elapsedSeconds);if(state.tabletop.elapsedSeconds%10===0)scheduleSave();},1000);}else clearInterval(tabletopInterval);renderTabletop();scheduleSave();}

function renderVersions(){
  $('#versionsList').innerHTML=state.versions.map((v,index)=>`<div class="version-item"><div><b>${escapeHtml(v.version)}</b><p>${escapeHtml(v.reason||'Sem motivo informado')}</p><small>${new Date(v.createdAt).toLocaleString('pt-BR')}</small></div><div class="version-actions"><button class="button small secondary" data-compare-version="${v.id}">Comparar</button><button class="button small secondary" data-restore-version="${v.id}">Restaurar</button><button class="icon-button" data-delete-version="${v.id}">−</button></div></div>`).join('')||'<div class="empty-state">Nenhuma versão criada.</div>';
  $$('[data-restore-version]').forEach(btn=>btn.onclick=async()=>{const v=state.versions.find(x=>x.id===btn.dataset.restoreVersion);if(!await confirmDelete(`Restaurar a versão ${v.version}?`))return;checkpoint();const versions=state.versions;state=normalizeState(deepClone(v.snapshot));state.versions=versions;renderAll();scheduleSave();});
  $$('[data-delete-version]').forEach(btn=>btn.onclick=()=>{checkpoint();state.versions=state.versions.filter(v=>v.id!==btn.dataset.deleteVersion);renderVersions();scheduleSave();});
  $$('[data-compare-version]').forEach(btn=>btn.onclick=()=>{const v=state.versions.find(x=>x.id===btn.dataset.compareVersion);const changes=diffVersions(v.snapshot,{...state,versions:[]});$('#versionDiff').className='diff-list';$('#versionDiff').innerHTML=changes.map(c=>`<div class="diff-item"><div class="diff-path">${escapeHtml(c.path)}</div><del>${escapeHtml(JSON.stringify(c.before))}</del><br><ins>${escapeHtml(JSON.stringify(c.after))}</ins></div>`).join('')||'<div class="empty-state">Sem diferenças.</div>';});
}

async function createVersion(){const reason=await promptText('Motivo da versão:','Revisão do playbook','Criar versão');if(reason===null)return;checkpoint();const snapshot=deepClone({...state,versions:[],audit:[]});state.versions.unshift({id:uid('version'),version:state.meta.version,createdAt:new Date().toISOString(),reason:reason||'Revisão do playbook',snapshot});state.audit.unshift({id:uid('audit'),action:'VERSION_CREATED',time:new Date().toISOString(),detail:reason||'Revisão do playbook'});renderVersions();scheduleSave();toast('Versão criada.');}

function exportFile(type){const validation=validateState(state),base=slugify(`${state.meta.id}-${state.meta.title}`);if(type==='json')downloadText(`${base}.json`,JSON.stringify(state,null,2),'application/json');if(type==='markdown')downloadText(`${base}.md`,toMarkdown(state,validation),'text/markdown;charset=utf-8');if(type==='csv')downloadText(`${base}-matriz.csv`,toCsv(state),'text/csv;charset=utf-8');if(type==='mermaid')downloadText(`${base}.mmd`,toMermaid(state),'text/plain;charset=utf-8');toast(`Exportação ${type} gerada.`);}

function importMarkdown(text){const title=text.match(/^#\s+(.+)$/m)?.[1]?.trim()||'Playbook importado';const imported=createDefaultState();imported.meta.title=title;imported.meta.description='Conteúdo importado de Markdown. Revise o mapeamento e preserve o arquivo original.';const objective=text.match(/##\s+1\.\s+Objetivo\s+([\s\S]*?)(?=\n##|$)/i)?.[1]||'';const items=[...objective.matchAll(/^-\s+(.+)$/gm)].map(m=>({id:uid('item'),text:m[1],required:false}));if(items.length)imported.sections.objectives=items;imported.sections.custom.push({id:uid('section'),title:'Markdown original importado',items:[{id:uid('field'),label:'Conteúdo original',value:text,type:'markdown'}]});return imported;}

async function handleFile(file){try{const text=await file.text();checkpoint();state=pendingImportType==='markdown'||file.name.endsWith('.md')?importMarkdown(text):normalizeState(JSON.parse(text));selected=null;renderAll();scheduleSave();toast('Arquivo importado.');}catch(error){toast(`Falha ao importar: ${error.message}`);}}

function bindStaticEvents(){
  const sidebar = $('#sidebar');
  const mobileMenuBtn = $('#mobileMenuBtn');
  const isMobileLayout = () => window.matchMedia('(max-width: 960px)').matches;
  const closeMobileSidebar = () => {
    sidebar.classList.remove('mobile-open');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
  };
  $$('.nav-item').forEach(btn=>btn.onclick=()=>{setView(btn.dataset.view);if(isMobileLayout())closeMobileSidebar();});$$('[data-go]').forEach(btn=>btn.onclick=()=>setView(btn.dataset.go));
  $('#saveBtn').onclick=()=>persistState(true);$('#undoBtn').onclick=undo;$('#redoBtn').onclick=redo;
  $('#newBtn').onclick=async()=>{if(!await confirmDelete('Criar um novo playbook? O atual continuará salvo somente se você exportar ou versionar.'))return;checkpoint();state=createDefaultState();selected=null;renderAll();scheduleSave();setView('editor');};
  $('#experienceMode').onchange=event=>{state.preferences.mode=event.target.value;document.body.classList.toggle('advanced',event.target.value==='advanced');scheduleSave();};
  $('#themeToggle').onclick=()=>{state.preferences.theme=state.preferences.theme==='dark'?'light':'dark';renderAll();scheduleSave();};
  $('#sidebarToggle').onclick=()=>{
    if(isMobileLayout()){
      closeMobileSidebar();
      return;
    }
    const collapsed=$('#sidebar').classList.toggle('collapsed');
    $('#sidebarToggle').setAttribute('aria-label',collapsed?'Expandir menu':'Recolher menu');
    $('#sidebarToggle').title=collapsed?'Expandir menu':'Recolher menu';
  };
  mobileMenuBtn.onclick=()=>{
    sidebar.classList.remove('collapsed');
    const open=sidebar.classList.toggle('mobile-open');
    mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  $('#helpBtn').onclick=()=>openHelp();
  $('#importMenuBtn').onclick=()=>toggleMenu('importMenu');$('#exportMenuBtn').onclick=()=>toggleMenu('exportMenu');
  $$('[data-import]').forEach(btn=>btn.onclick=()=>{pendingImportType=btn.dataset.import;$('#fileInput').accept=pendingImportType==='json'?'.json,application/json':'.md,.markdown,text/markdown';$('#fileInput').click();$('#importMenu').hidden=true;});
  $$('[data-export]').forEach(btn=>btn.onclick=()=>{exportFile(btn.dataset.export);$('#exportMenu').hidden=true;});
  $('#fileInput').onchange=event=>{const file=event.target.files[0];if(file)handleFile(file);event.target.value='';};
  $$('[data-meta]').forEach(input=>input.oninput=()=>{state.meta[input.dataset.meta]=input.value;scheduleSave();renderHeader();renderDashboard();});
  $('#addCustomSectionBtn').onclick=()=>{checkpoint();state.sections.custom.push({id:uid('section'),title:'Nova seção',items:[{id:uid('field'),label:'Novo campo',value:'',type:'text'}]});renderEditor();scheduleSave();};
  $('#addRoleBtn').onclick=()=>{checkpoint();state.roles.push({id:uid('role'),role:'Novo papel',responsibility:'',canContain:false,channel:''});renderRoles();scheduleSave();};
  $('#addSeverityBtn').onclick=()=>{checkpoint();state.severityMatrix.push({id:uid('sev'),confidence:'',impact:'',criticality:'',scope:'',result:''});renderSeverity();scheduleSave();};
  $('#paletteSearch').oninput=e=>renderPalette(e.target.value);$('#workflowViewport').ondragover=e=>e.preventDefault();$('#workflowViewport').ondrop=e=>{e.preventDefault();const type=e.dataTransfer.getData('application/x-node-type');if(type){const p=canvasPoint(e.clientX,e.clientY);addNode(type,p.x,p.y);}};
  $('#autoLayoutBtn').onclick=autoLayout;$('#fitViewBtn').onclick=fitView;$('#zoomInBtn').onclick=()=>changeZoom(.1);$('#zoomOutBtn').onclick=()=>changeZoom(-.1);$('#centerCanvasBtn').onclick=()=>$('#workflowViewport').scrollTo({left:0,top:0,behavior:'smooth'});$('#fullscreenCanvasBtn').onclick=()=>$('#canvasWrap').requestFullscreen?.();
  $('#deleteWorkflowSelectionBtn').onclick=()=>{if(connecting)return cancelConnection();if(!selected)return;if(selected.kind==='node')deleteNode(selected.id);else deleteEdge(selected.id);};
  $('#workflowCanvas').onclick=event=>{if(event.target===event.currentTarget||event.target.id==='nodesLayer'){selected=null;renderWorkflow();}};
  $('#addRowBtn').onclick=()=>{checkpoint();const row={id:uid('row')};state.matrixColumns.forEach(c=>row[c.key]='');state.matrixRows.push(row);renderMatrix();scheduleSave();};
  $('#addColumnBtn').onclick=async()=>{const label=await promptText('Nome da nova coluna:','Campo personalizado','Nova coluna');if(!label)return;checkpoint();const key=`custom_${Date.now()}`;state.matrixColumns.push({id:uid('col'),key,label,custom:true});state.matrixRows.forEach(r=>r[key]='');renderMatrix();scheduleSave();};
  $('#matrixSearch').oninput=renderMatrix;
  $('#addTimelineBtn').onclick=()=>{checkpoint();state.timeline.push({id:uid('time'),offset:'T+00',phase:'Nova fase',action:'Nova ação',owner:'',status:'Pendente',evidence:'',duration:5});renderTimeline();scheduleSave();};
  $('#sortTimelineBtn').onclick=()=>{checkpoint();state.timeline.sort((a,b)=>parseOffset(a.offset)-parseOffset(b.offset));renderTimeline();scheduleSave();};
  $$('.tab').forEach(tab=>tab.onclick=()=>{$$('.tab').forEach(t=>t.classList.toggle('active',t===tab));$$('.tab-panel').forEach(p=>p.classList.toggle('active',p.dataset.tabPanel===tab.dataset.tab));});
  $('#addEvidenceBtn').onclick=()=>{checkpoint();state.evidence.push({id:uid('evidence'),name:'Nova evidência',source:'',format:'',required:true,preservation:'Preservar original',retention:'Conforme política',hash:''});renderEvidence();scheduleSave();};
  $('#addIocBtn').onclick=()=>{checkpoint();state.iocs.push({id:uid('ioc'),type:'IP',value:'',source:'',confidence:'',tags:[]});renderIocs();scheduleSave();};
  $('#addAssetBtn').onclick=()=>{checkpoint();state.assets.push({id:uid('asset'),type:'Servidor',name:'Novo ativo',ip:'',criticality:'Média',owner:'',environment:''});renderAssets();scheduleSave();};
  $('#addRunbookBtn').onclick=()=>{checkpoint();state.runbooks.push({id:uid('runbook'),title:'Novo runbook',objective:'',prerequisites:'',validation:'',rollback:''});renderRunbooks();scheduleSave();};
  $('#templateSearch').oninput=renderTemplates;$('#runValidationBtn').onclick=()=>{renderQuality();toast('Validação executada.');};
  $('#startTabletopBtn').onclick=toggleTabletop;$('#resetTabletopBtn').onclick=()=>{clearInterval(tabletopInterval);checkpoint();state.tabletop={running:false,startedAt:null,currentNodeId:state.nodes.find(n=>n.type==='start')?.id||null,notes:[],elapsedSeconds:0};renderTabletop();scheduleSave();};
  $('#addTabletopNoteBtn').onclick=()=>{state.tabletop.notes.push({id:uid('note'),time:new Date().toISOString(),text:'Nova observação'});renderTabletop();scheduleSave();};
  $('#createVersionBtn').onclick=createVersion;
  window.addEventListener('keydown',event=>{if(event.key==='Escape'&&connecting){event.preventDefault();cancelConnection();return;}if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){event.preventDefault();event.shiftKey?redo():undo();}if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='y'){event.preventDefault();redo();}if(['Delete','Backspace'].includes(event.key)&&selected&&!event.target.matches('input,textarea,select')){event.preventDefault();if(selected.kind==='node')deleteNode(selected.id);else deleteEdge(selected.id);}});
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredInstallPrompt=event;$('#installBtn').hidden=false;});$('#installBtn').onclick=async()=>{if(!deferredInstallPrompt)return;deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;$('#installBtn').hidden=true;};
  document.addEventListener('click',event=>{if(!event.target.closest('.menu-wrap'))$$('.dropdown').forEach(d=>d.hidden=true);if(isMobileLayout()&&sidebar.classList.contains('mobile-open')&&!event.target.closest('#sidebar')&&!event.target.closest('#mobileMenuBtn'))closeMobileSidebar();});
}
function parseOffset(value){const match=String(value).match(/(\d+)/);return match?Number(match[1]):999999;}
function changeZoom(delta){state.preferences.zoom=Math.max(.4,Math.min(1.6,Number((state.preferences.zoom+delta).toFixed(1))));renderWorkflow();scheduleSave();}
function toggleMenu(id){const menu=$(`#${id}`);const next=menu.hidden;$$('.dropdown').forEach(d=>d.hidden=true);menu.hidden=!next;}
function openHelp(){$('#modalTitle').textContent='Como usar';$('#modalBody').innerHTML='<div class="inspector-form"><p><b>Conectar blocos:</b> arraste o ponto colorido de saída até o ponto azul de entrada.</p><p><b>Adicionar/remover:</b> use os botões + e −. Exclusões com conteúdo pedem confirmação.</p><p><b>Reordenar:</b> arraste itens pelo símbolo ⠿.</p><p><b>Exportar:</b> Markdown inclui o diagrama em Mermaid; JSON preserva posições, campos e conexões.</p><p><b>Segurança:</b> não insira senhas, tokens ou dados reais no ambiente de demonstração.</p></div>';$('#modalConfirm').textContent='Entendi';$('#modal').showModal();}

async function init(){
  state=await loadState();
  bindStaticEvents();startGlobalPointerHandlers();renderAll();
  const hash=location.hash.slice(1);if($(`[data-view-panel="${hash}"]`))setView(hash);
  if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(console.warn);
}

init().catch(error=>{console.error(error);document.body.innerHTML=`<main style="padding:2rem"><h1>Falha ao iniciar</h1><pre>${escapeHtml(error.stack||error.message)}</pre></main>`;});
