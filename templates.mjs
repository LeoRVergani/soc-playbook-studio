import { createDefaultState, createBaseNode, uid, deepClone } from './core.mjs';

const CATALOG = [
  ['phishing','Phishing','E-mail suspeito recebido','Analisar remetente, cabeçalhos, URLs, anexos e alcance; conter mensagens maliciosas com aprovação.','E-mail original, cabeçalhos completos, URLs, anexos, hashes, destinatários'],
  ['malicious-attachment','Anexo malicioso','Anexo suspeito detectado','Preservar e analisar anexos potencialmente maliciosos sem executar conteúdo não confiável.','Arquivo, hash SHA-256, e-mail original, sandbox, EDR'],
  ['malicious-url','URL maliciosa','URL suspeita observada','Validar reputação, acesso, redirecionamentos e alcance da URL antes de bloquear.','URL original, cadeia de redirecionamento, proxy, DNS, usuários'],
  ['malicious-ip','IP com reputação maliciosa','Comunicação com IP suspeito','Correlacionar reputação, direção, ação do controle e impacto antes de conter.','IP, porta, direção, ação, sessão, ativo, full_log'],
  ['brute-force','Força bruta','Falhas repetidas de autenticação','Diferenciar erro legítimo, password spraying e força bruta; verificar sucesso posterior.','Usuário, IP, falhas, sucessos, MFA, janela'],
  ['failed-then-success','Falhas seguidas de sucesso','Login após múltiplas falhas','Investigar autenticação bem-sucedida após sequência suspeita de falhas.','Usuário, origem, dispositivo, MFA, sessão, geolocalização'],
  ['account-compromise','Conta comprometida','Uso anômalo de conta','Conter sessões, preservar evidências e validar impacto em identidade e recursos.','Conta, sessões, tokens, MFA, privilégios, atividades'],
  ['privileged-account','Conta privilegiada comprometida','Anomalia em conta privilegiada','Tratar com prioridade elevada e aprovação coordenada devido ao potencial impacto.','Conta, privilégios, comandos, sessões, ativos críticos'],
  ['malware','Malware','Detecção EDR/XDR','Validar detecção, preservar artefatos, isolar quando autorizado e erradicar persistência.','Alerta EDR, hash, processo, árvore, conexões, arquivo'],
  ['ransomware','Ransomware','Indício de criptografia ou nota de resgate','Limitar propagação, preservar evidências e coordenar recuperação e comunicação.','Hosts, extensões, processos, compartilhamentos, backups, nota'],
  ['c2','Comunicação com C2','Beaconing ou destino C2','Confirmar comunicação, identificar processo e escopo, conter canal e origem.','IP/domínio, periodicidade, processo, DNS, proxy, endpoint'],
  ['port-scan','Varredura de portas','Múltiplas portas ou destinos acessados','Diferenciar scanner autorizado, reconhecimento externo e movimentação interna.','Origem, destinos, portas, taxa, allowlist, ativos'],
  ['dos','DoS','Aumento anormal de tráfego','Identificar alvo, vetor, impacto e capacidade antes de mitigar.','Volume, origem, destino, serviço, métricas, A10'],
  ['ddos','DDoS','Tráfego distribuído anormal','Coordenar mitigação distribuída, capacidade, bloqueios e comunicação.','Top talkers, ASN, vetor, taxa, disponibilidade, upstream'],
  ['exfiltration','Exfiltração','Transferência anormal de dados','Validar volume, destino, dados envolvidos, usuário e controles de saída.','Bytes, destino, usuário, classificação, DLP, proxy'],
  ['lateral-movement','Movimentação lateral','Acesso lateral suspeito','Correlacionar autenticações, protocolos administrativos e propagação entre ativos.','Origem, destino, usuário, SMB/RDP/WinRM, EDR'],
  ['persistence','Persistência','Alteração de mecanismo de inicialização','Identificar mecanismo, origem, usuário e artefatos relacionados.','Serviço, tarefa, registro, cron, binário, usuário'],
  ['critical-file','Alteração de arquivo crítico','Mudança em arquivo monitorado','Validar mudança autorizada, integridade, origem e impacto.','Arquivo, hash anterior/novo, usuário, processo, change'],
  ['credential-abuse','Uso indevido de credenciais','Credencial usada fora do padrão','Investigar origem, privilégio, sessão, atividade e possível exposição.','Conta, origem, MFA, dispositivo, recursos, horário'],
  ['ips','Detecção IPS','Proteção IPS acionada','Separar ação, severidade, confiança, impacto, origem e evidência de comprometimento.','full_log, Log UID, Session ID, ação, proteção, CVE'],
  ['exploited-vulnerability','Vulnerabilidade explorada','Exploração detectada','Confirmar versão vulnerável, sucesso, alcance e necessidade de correção e contenção.','CVE, ativo, versão, payload, resposta, patches'],
  ['webshell','Web shell','Arquivo ou comando web suspeito','Preservar artefato, identificar acesso, persistência e comandos executados.','Arquivo, hash, access logs, processo, usuário, conexões'],
  ['sensitive-file','Acesso a arquivo sensível','Tentativa contra arquivo sensível','Validar se recurso existe, ação do controle, resposta e possível exposição.','URL, status, bytes, WAF, servidor web, arquivo'],
  ['data-leak','Vazamento de dados','Indício de exposição de dados','Avaliar dados, titulares, escopo, origem, obrigações e contenção.','Amostra, classificação, origem, destino, usuários, timeline'],
  ['cloud-incident','Incidente em nuvem','Alerta em serviço de nuvem','Correlacionar identidade, recurso, região, API e controles nativos.','CloudTrail/Audit, identidade, recurso, IP, ação, região'],
  ['wazuh-checkpoint-iris','Wazuh + Check Point + DFIR-IRIS','Alerta Check Point ingerido pelo Wazuh','Preservar JSON/full_log, separar fonte, enriquecimento, IA e conclusão humana.','Index, document ID, Wazuh ID, full_log, Log UID, Session ID'],
];

function workflowFor(title) {
  const n1 = createBaseNode('start', 60, 160, 'Receber alerta');
  const n2 = createBaseNode('evidence', 330, 150, 'Preservar evento original');
  const n3 = createBaseNode('action', 620, 150, `Triar ${title.toLowerCase()}`);
  const n4 = createBaseNode('decision', 910, 130, 'Há evidência suficiente?');
  const n5 = createBaseNode('action', 1220, 40, 'Investigar e correlacionar');
  const n6 = createBaseNode('end', 1220, 330, 'Encerrar ou solicitar mais dados');
  const n7 = createBaseNode('approval', 1510, 30, 'Solicitar aprovação de contenção');
  const n8 = createBaseNode('containment', 1800, 30, 'Conter e validar');
  n8.rollback = 'Executar o runbook de reversão da ação aplicada.';
  const n9 = createBaseNode('end', 2090, 30, 'Recuperar, documentar e encerrar');
  const edge = (a, out, b, label, condition='') => ({ id: uid('edge'), source:a.id, sourceHandle:out.id, target:b.id, targetHandle:'input', label, condition, type:'smooth', animated:false });
  return {
    nodes:[n1,n2,n3,n4,n5,n6,n7,n8,n9],
    edges:[
      edge(n1,n1.outputs[0],n2,'Próximo'), edge(n2,n2.outputs[0],n3,'Preservado'), edge(n3,n3.outputs[0],n4,'Triagem concluída'),
      edge(n4,n4.outputs[0],n5,'Sim'), edge(n4,n4.outputs[1],n6,'Não'), edge(n5,n5.outputs[0],n7,'Contenção necessária'),
      edge(n7,n7.outputs[0],n8,'Aprovado'), edge(n8,n8.outputs[0],n9,'Validado'),
    ],
  };
}

export const templates = CATALOG.map(([id,title,trigger,objective,inputs]) => ({
  id, title, trigger, objective, inputs: inputs.split(', '),
  category: id === 'wazuh-checkpoint-iris' ? 'Integração' : 'Resposta a incidentes',
  severity: ['ransomware','privileged-account','data-leak'].includes(id) ? 'Crítica' : ['malware','c2','exfiltration','webshell'].includes(id) ? 'Alta' : 'Média',
}));

export function applyTemplate(templateId) {
  const template = templates.find(t => t.id === templateId);
  if (!template) throw new Error('Template não encontrado.');
  const state = createDefaultState();
  state.meta.id = `PB-SOC-${String(templates.indexOf(template) + 1).padStart(3,'0')}`;
  state.meta.title = template.title;
  state.meta.description = template.objective;
  state.meta.tags = [template.id, 'template', 'demo'];
  state.sections.objectives = [{ id: uid('item'), text: template.objective, required: true }];
  state.sections.triggers = [{ id: uid('item'), text: template.trigger, required: true }];
  state.sections.inputs = template.inputs.map(text => ({ id: uid('item'), text, required: true }));
  const wf = workflowFor(template.title);
  state.nodes = wf.nodes;
  state.edges = wf.edges;
  state.matrixRows = [
    { id:uid('row'), phase:'Detecção', title:'Registrar e preservar alerta original', owner:'SOC N1', tool:'SIEM / Case Management', input:template.inputs[0] || 'Alerta', output:'Evidência preservada', approval:'Não', rollback:'N/A', sla:'10 min' },
    { id:uid('row'), phase:'Triagem', title:`Validar ${template.title.toLowerCase()}`, owner:'SOC N1', tool:'Fontes do ambiente', input:'Alerta e contexto', output:'Classificação inicial', approval:'Não', rollback:'N/A', sla:'20 min' },
    { id:uid('row'), phase:'Investigação', title:'Correlacionar e definir escopo', owner:'SOC N2', tool:'SIEM / EDR / Firewall', input:'IoCs e ativos', output:'Escopo e impacto', approval:'Não', rollback:'N/A', sla:'60 min' },
    { id:uid('row'), phase:'Contenção', title:'Executar ação autorizada e validar', owner:'Equipe responsável', tool:'Controle aplicável', input:'Aprovação', output:'Risco limitado', approval:'Sim', rollback:'Documentado no runbook', sla:'Conforme severidade' },
  ];
  return deepClone(state);
}
