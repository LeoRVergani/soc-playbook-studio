# Melhores práticas incorporadas

## Conteúdo mínimo do playbook

- identificação, versão, status, proprietário e aprovador;
- objetivo, escopo, exclusões e gatilhos;
- fontes e dados obrigatórios de entrada;
- papéis, autoridade e comunicação;
- severidade da fonte separada da prioridade operacional;
- triagem, investigação e pontos de decisão;
- contenção com aprovação, impacto, validação e rollback;
- erradicação, recuperação e monitoramento;
- evidências, IoCs, ativos e timeline;
- critérios de escalonamento e encerramento;
- métricas, revisão e lições aprendidas.

## O que evitar

- “Analisar logs” sem dizer fonte, janela, filtro e resultado esperado.
- Tratar análise de IA como evidência primária.
- Classificar como crítico somente por reputação de IP.
- Automatizar bloqueios sem allowlist, aprovação, timeout e rollback.
- Armazenar senha, token, segredo ou chave de API.
- Confundir ação `Prevent` com nível de evidência.
- Fechar o caso apenas porque um indicador foi bloqueado.
- Perder JSON original, `full_log`, IDs e timezone.

## Teste recomendado

1. Escolher cenário real anonimizado ou simulado.
2. Entregar o playbook a alguém que não o escreveu.
3. Executar somente com o documento.
4. Registrar lacunas, ambiguidades e atrasos.
5. Corrigir e repetir.
6. Realizar tabletop.
7. Homologar com responsáveis técnicos e operacionais.
