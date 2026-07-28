# SOC Playbook Studio 2.0.2

PWA offline e sem dependências externas para criação, edição, validação, simulação e exportação de playbooks de SOC e resposta a incidentes.

## Destaques funcionais

- Workflow visual com blocos arrastáveis, pontos de entrada/saída e setas reais.
- Conexões persistentes, selecionáveis, editáveis, invertíveis, reconectáveis pelo painel e removíveis.
- Saídas dinâmicas em decisões: `+ Adicionar saída` e `−` para remover.
- Campos repetíveis com `+`, `−` e reordenação por drag and drop.
- Campos e seções personalizados.
- Editor guiado para iniciantes e modo avançado.
- Planilha operacional com linhas e colunas dinâmicas, reordenação e CSV pt-BR.
- Timeline interativa com reordenação.
- Catálogo de evidências, IoCs, ativos e runbooks.
- 26 templates preenchidos, incluindo Wazuh + Check Point + n8n + DFIR-IRIS.
- Motor de validação e classificação de maturidade.
- Tabletop com cronômetro, caminhos do workflow e notas.
- Versionamento local, restauração e comparação de snapshots.
- Exportação Markdown com Mermaid, JSON, CSV e Mermaid separado.
- Importação JSON e importação básica de Markdown.
- Persistência em IndexedDB com fallback para localStorage.
- Tema claro/escuro, PWA e funcionamento offline.

## Executar

O projeto não exige instalação de pacotes.

### Windows — opção recomendada

Dê dois cliques em:

```text
start-windows.bat
```

O PowerShell iniciará o servidor e abrirá automaticamente:

```text
http://localhost:8080
```

Mantenha a janela do servidor aberta durante o uso.

### Windows com Python instalado

```bash
py -m http.server 8080
```

ou:

```bash
python -m http.server 8080
```

### Linux/macOS

```bash
python3 -m http.server 8080
```

Abrir `index.html` diretamente permite parte das funções, mas o servidor local é necessário para módulos JavaScript e service worker em todos os navegadores.

## Testar

```bash
npm test
npm run check
```

## Deploy no Cloudflare Pages

Use a raiz deste diretório como saída estática:

```text
Framework preset: None
Build command: vazio
Build output directory: /
```

O deploy precisa incluir estes arquivos na raiz publicada:

```text
index.html
styles.css
app.js
core.mjs
templates.mjs
manifest.webmanifest
sw.js
_headers
_redirects
assets/icon.svg
```

Não inclua scripts externos do ambiente corporativo, como Check Point/Zero Phishing, dentro do app. Esses scripts são injetados pelo navegador/proxy e não fazem parte do SOC Playbook Studio. Se `/app.js` ou `/manifest.webmanifest` retornarem `522`, o problema está na entrega/cache do Cloudflare Pages ou na rede entre navegador e Cloudflare; com `app.js` indisponível, a navegação da interface não executa.

Depois de publicar uma nova versão, se o navegador continuar com uma versão antiga, limpe o service worker/cache do site em DevTools → Application → Service Workers → Unregister e recarregue.

## Segurança e privacidade

- O ambiente inicial usa somente dados fictícios.
- Não coloque chaves, senhas, tokens ou dados corporativos reais.
- Conteúdo importado é tratado como texto; scripts importados não são executados.
- A aplicação não depende de scripts externos.
- O protótipo é local e não envia dados para serviços externos.

## Estrutura

```text
soc-playbook-studio/
├── index.html
├── styles.css
├── app.js
├── core.mjs
├── templates.mjs
├── manifest.webmanifest
├── sw.js
├── assets/
├── docs/
└── tests/
```

## Escopo entregue e roadmap

Esta entrega implementa uma versão local funcional. Integrações reais com Wazuh, DFIR-IRIS, n8n, Entra ID e PostgreSQL permanecem deliberadamente desativadas e documentadas no roadmap. Ações de contenção são documentais ou simuladas; o projeto não executa comandos em ambientes corporativos.

Consulte `docs/PROJECT_SPEC.md`, `docs/RESEARCH.md`, `docs/ARCHITECTURE.md` e `docs/ROADMAP.md`.
