# Pesquisa técnica — 27/07/2026

## Resposta a incidentes

- NIST SP 800-61 Rev. 3 integra resposta a incidentes à gestão de risco e ao CSF 2.0.
- Os playbooks da CISA reforçam procedimentos padronizados para identificar, coordenar, remediar, recuperar e acompanhar mitigação.

Decisão aplicada: o produto organiza preparação, detecção, resposta, recuperação e melhoria; diferencia severidade da fonte de prioridade operacional.

## Conhecimento ofensivo e defensivo

- MITRE ATT&CK fornece táticas e técnicas observadas.
- MITRE D3FEND fornece vocabulário e relações de técnicas defensivas.

Decisão aplicada: campos ATT&CK/D3FEND são referências e não devem ser inventados pela IA.

## Playbooks estruturados

- OASIS CACAO 2.0 define playbooks compartilháveis e estruturados.

Decisão aplicada: o modelo local preserva IDs, tipos de nó, caminhos, condições e metadados para futura exportação CACAO.

## Wazuh e DFIR-IRIS

- Wazuh registra alertas em `alerts.json` e `alerts.log`; os decoders extraem campos, mas o evento original deve ser preservado.
- DFIR-IRIS aceita alertas via API e permite conteúdo JSON livre da fonte.

Decisão aplicada: templates exigem JSON original/`full_log` e separam fonte, enriquecimento, IA e conclusão humana.

## Workflow visual

- A documentação do XYFlow/React Flow descreve handles específicos, setas e reconexão de edges.

Decisão aplicada: a versão local reproduz os conceitos de handles, sourceHandle, targetHandle, edge editável e persistência. A migração para XYFlow está no roadmap corporativo.

## Acessibilidade, PWA e armazenamento

- WCAG 2.2 orienta acessibilidade.
- Service workers e manifest permitem experiência PWA e offline.
- IndexedDB é apropriado para dados estruturados client-side.

Decisão aplicada: PWA offline, IndexedDB, foco visível, labels, redução de movimento e ações não dependentes apenas de cor.

## Segurança web

- OWASP recomenda validação contextual, prevenção de XSS e CSP como camada adicional.

Decisão aplicada: CSP restritiva, escape de entradas e nenhuma execução de conteúdo importado.
