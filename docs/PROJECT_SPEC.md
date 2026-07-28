# Especificação do produto

## Visão

O SOC Playbook Studio é um workspace visual para transformar conhecimento operacional em playbooks claros, executáveis, testáveis e auditáveis. Ele não é somente um editor de texto: combina documento, workflow, planilha, timeline, evidências, templates, validação e simulação.

## Princípios

1. Plano de resposta, playbook e runbook são artefatos diferentes.
2. Alerta não é automaticamente incidente.
3. Evidência original, enriquecimento, análise de IA e conclusão humana devem ficar separados.
4. JSON original e `full_log` nunca devem ser descartados em favor de resumos.
5. Ações críticas exigem autoridade, aprovação, validação, auditoria e rollback.
6. Reputação ou IoC isolado não comprovam comprometimento.
7. O procedimento manual deve ser testado antes da automação.
8. Cada etapa precisa de entrada, ação, responsável, resultado e critério de saída.

## Perfis

- Iniciante: orientação, exemplos, glossário e validações amigáveis.
- SOC N1: triagem, preservação, registro e escalonamento.
- SOC N2/N3: investigação, correlação e recomendação.
- DFIR: evidências, timeline, escopo e preservação.
- SOAR: condições, variáveis, integrações e automação futura.
- Coordenação: aprovação, versionamento, métricas e tabletop.

## Módulos implementados

- Dashboard.
- Editor guiado e campos dinâmicos.
- Workflow visual com setas.
- Planilha operacional.
- Timeline.
- Evidências, IoCs, ativos e runbooks.
- Biblioteca com 26 templates.
- Quality gate.
- Tabletop.
- Versionamento local.
- Importação e exportação.
- PWA offline.

## Critérios críticos

- Os conectores dos blocos são funcionais.
- A prévia da seta aparece durante o arraste.
- A seta acompanha o bloco durante a movimentação.
- A conexão pode ser selecionada, editada, invertida, reconectada via seletores e excluída.
- Conexões são persistidas no JSON e exportadas em Mermaid.
- Itens repetíveis possuem `+`, `−` e reordenação.
- Saídas das decisões são dinâmicas.
- Campos personalizados permanecem em salvamento, importação e exportação.
