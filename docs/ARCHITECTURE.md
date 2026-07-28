# Arquitetura

## Decisão da versão local

A versão 2.0 é uma SPA sem dependências externas e sem etapa de build. A escolha prioriza:

- execução offline imediata;
- facilidade de auditoria do código;
- ausência de CDN e supply chain de runtime;
- distribuição como ZIP;
- funcionamento em laboratório sem acesso à internet.

A interface usa HTML semântico, CSS e módulos JavaScript. O workflow usa nós HTML e uma camada SVG para setas e rótulos.

## Componentes

- `index.html`: shell, navegação e regiões acessíveis.
- `styles.css`: design system, temas e responsividade.
- `app.js`: interface, eventos, persistência, workflow e módulos funcionais.
- `core.mjs`: modelo, validação, Mermaid, Markdown, CSV e diff.
- `templates.mjs`: catálogo e geração de templates.
- `sw.js`: cache offline.
- IndexedDB: workspace ativo.
- localStorage: fallback de persistência.

## Workflow

Cada nó guarda:

- posição e largura;
- tipo e conteúdo;
- entrada;
- uma ou mais saídas;
- responsável, ferramenta, evidência, SLA, aprovação e rollback;
- campos personalizados.

Cada conexão guarda:

- origem e saída específica;
- destino e entrada;
- rótulo e condição;
- estilo e estado de animação.

## Evolução corporativa recomendada

- React + TypeScript + XYFlow para colaboração e funcionalidades avançadas de canvas.
- API NestJS/Fastify.
- PostgreSQL + histórico imutável.
- OIDC/Microsoft Entra ID.
- armazenamento de anexos S3 compatível.
- filas e workers para integrações.
- workspaces, RBAC e trilha de auditoria.
