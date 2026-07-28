# Segurança

## Controles implementados

- Content Security Policy sem scripts ou conexões externas; estilos inline são permitidos somente porque o canvas calcula posições e dimensões dinamicamente.
- `object-src 'none'` e `frame-ancestors 'none'`.
- Importações tratadas como texto/JSON; nenhuma instrução importada é executada.
- Escape de conteúdo antes de inserção em HTML.
- Persistência local, sem telemetria e sem chamadas externas.
- Alertas quando padrões semelhantes a segredos aparecem no workflow.
- Confirmação para exclusões com perda de conteúdo ou dependências.

## Limitações

- O armazenamento local não é criptografado.
- Qualquer usuário com acesso ao perfil do navegador pode acessar os dados.
- Não há autenticação, segregação ou RBAC nesta versão.
- Não é apropriado inserir evidências reais ou dados sensíveis.

## Modelo de ameaça resumido

- XSS por conteúdo importado: mitigado por escape e CSP.
- execução de script importado: não suportada.
- exposição local: reduzir usando dados fictícios e perfil controlado.
- dependências comprometidas: versão local não usa dependências de runtime.
- automação destrutiva: não implementada; ações são documentais/simuladas.
