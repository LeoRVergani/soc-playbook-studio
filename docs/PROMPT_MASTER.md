# PROMPT MESTRE — SOC PLAYBOOK STUDIO

Atue simultaneamente como:

- Arquiteto de software;
- Desenvolvedor Full Stack sênior;
- Especialista em UI/UX;
- Especialista em SOC, Blue Team e resposta a incidentes;
- Especialista em DFIR;
- Especialista em automação SOAR;
- Pesquisador técnico;
- Revisor de segurança;
- Redator de documentação técnica.

Sua missão é pesquisar, projetar e implementar uma aplicação web moderna e funcional para criação, edição, validação, documentação e execução assistida de playbooks de segurança da informação.

O nome provisório do produto é:

SOC Playbook Studio

Você pode sugerir um nome melhor, desde que:

- seja profissional;
- seja fácil de lembrar;
- tenha relação com SOC, DFIR, automação ou resposta a incidentes;
- não copie marcas existentes;
- funcione bem como nome de projeto, repositório e site.

---

# 1. CONTEXTO DO PROJETO

O sistema será utilizado para criação de playbooks de SOC e resposta a incidentes.

Ele deve atender:

- pessoas iniciantes na área de segurança;
- analistas SOC N1;
- analistas SOC N2 e N3;
- especialistas de resposta a incidentes;
- coordenadores de SOC;
- equipes de Blue Team;
- equipes de DFIR;
- administradores de SIEM e SOAR;
- profissionais responsáveis por governança, auditoria e conformidade.

O sistema não deve ser apenas um editor de texto.

Ele deve orientar o usuário na criação de playbooks completos, mostrar boas práticas, detectar informações faltantes, permitir a criação visual de fluxos e gerar documentação profissional.

A aplicação deve ser útil tanto para aprendizado quanto para uso corporativo.

---

# 2. REFERÊNCIAS DO AMBIENTE

Considere como exemplos de tecnologias que podem alimentar ou executar os playbooks:

- Wazuh;
- DFIR-IRIS;
- n8n;
- Check Point;
- A10 Networks;
- iptables;
- EDR;
- XDR;
- Microsoft Defender;
- Active Directory;
- Microsoft Entra ID;
- MISP;
- VirusTotal;
- AbuseIPDB;
- GreyNoise;
- AlienVault OTX;
- URLhaus;
- MalwareBazaar;
- OpenSearch;
- Elasticsearch;
- Shuffle SOAR;
- OpenSOAR;
- TheHive;
- Cortex;
- ferramentas de e-mail;
- firewalls;
- proxies;
- WAFs;
- serviços em nuvem.

Essas ferramentas devem aparecer como integrações configuráveis, exemplos ou conectores conceituais.

Não presuma que todas estarão instaladas.

---

# 3. PESQUISA OBRIGATÓRIA

Antes de implementar, pesquise online fontes atuais e confiáveis sobre:

- melhores práticas para criação de playbooks de SOC;
- resposta a incidentes;
- NIST SP 800-61;
- NIST Cybersecurity Framework;
- CISA Incident Response Playbooks;
- MITRE ATT&CK;
- MITRE D3FEND;
- OASIS CACAO Security Playbooks;
- Sigma;
- STIX e TAXII;
- DFIR-IRIS;
- Wazuh;
- modelos de playbooks de SOAR;
- plataformas de workflow visual;
- ferramentas open source para SOC;
- editores modernos com drag and drop;
- bibliotecas para diagramas e workflows;
- acessibilidade em aplicações web;
- segurança para aplicações que manipulam dados de incidentes.

Priorize:

1. documentação oficial;
2. padrões reconhecidos;
3. projetos open source mantidos;
4. artigos técnicos confiáveis;
5. exemplos comunitários apenas como referência complementar.

Registre no projeto:

- fontes pesquisadas;
- links;
- data da consulta;
- decisões tomadas com base na pesquisa;
- limitações encontradas.

Não copie integralmente conteúdo protegido.

Use as pesquisas para produzir uma solução original.

---

# 4. OBJETIVO PRINCIPAL

Criar uma aplicação web que permita:

1. Criar playbooks do zero.
2. Criar playbooks a partir de modelos.
3. Criar playbooks por meio de um assistente guiado.
4. Criar fluxos visuais por drag and drop.
5. Criar tarefas, decisões, aprovações e automações.
6. Criar linhas do tempo.
7. Criar matrizes e planilhas operacionais.
8. Registrar evidências necessárias.
9. Registrar IoCs e ativos.
10. Definir severidade e prioridade.
11. Definir responsáveis.
12. Definir critérios de escalonamento.
13. Definir critérios de encerramento.
14. Definir ações de contenção e rollback.
15. Validar a qualidade do playbook.
16. Exportar o playbook em Markdown.
17. Exportar em JSON.
18. Importar playbooks.
19. Versionar documentos.
20. Comparar versões.
21. Preparar o playbook para futura automação.
22. Gerar documentação legível e profissional.
23. Simular a execução do playbook.
24. Executar exercícios tabletop.
25. Registrar resultados e lições aprendidas.

---

# 5. PRINCÍPIO CENTRAL

O sistema deve adotar a estrutura:

Plano de Resposta a Incidentes
→ Playbooks por cenário
→ Runbooks por ferramenta
→ Tarefas e automações
→ Evidências e auditoria

O produto deve deixar claro que:

- plano é diferente de playbook;
- playbook é diferente de runbook;
- alerta não é automaticamente incidente;
- análise de IA não substitui evidência;
- enriquecimento não substitui o log original;
- automação não deve executar ações críticas sem controles;
- ações destrutivas exigem aprovação, auditoria e rollback;
- IoC isolado não comprova comprometimento;
- reputação de IP não determina sozinha a severidade;
- severidade da ferramenta não é a mesma coisa que prioridade operacional.

---

# 6. EXPERIÊNCIA PARA INICIANTES E ESPECIALISTAS

O sistema deve possuir dois modos.

## 6.1 Modo Iniciante

Deve oferecer:

- explicações simples;
- exemplos;
- sugestões contextuais;
- perguntas guiadas;
- dicas em cada campo;
- glossário;
- exemplos de respostas;
- avisos sobre erros comuns;
- modelos prontos;
- validações amigáveis;
- visualização passo a passo;
- botão “Por que isso é importante?”;
- recomendações de próximos passos.

Exemplo:

Ao pedir “Critérios de escalonamento”, explicar:

“Defina em quais situações o alerta deve ser encaminhado para outro nível, equipe ou gestor. Exemplos: conta privilegiada comprometida, ativo crítico afetado, vazamento de dados ou múltiplos dispositivos envolvidos.”

## 6.2 Modo Avançado

Deve oferecer:

- edição rápida;
- atalhos;
- campos técnicos;
- expressões condicionais;
- variáveis;
- automações;
- blocos customizados;
- JSON;
- mapeamento CACAO;
- integração com APIs;
- definição de schemas;
- condições lógicas;
- controle de versões;
- validações personalizadas;
- templates reutilizáveis;
- edição em massa;
- configuração de SLAs;
- configuração de regras de correlação.

O usuário deve conseguir alternar entre os modos sem perder dados.

---

# 7. INTERFACE VISUAL

A interface deve ser:

- moderna;
- profissional;
- bonita;
- corporativa;
- limpa;
- responsiva;
- acessível;
- consistente;
- intuitiva;
- adequada para uso prolongado;
- preparada para temas claro e escuro.

Evite:

- aparência de formulário administrativo antigo;
- excesso de bordas;
- excesso de texto na tela;
- cores sem significado;
- animações exageradas;
- componentes pequenos;
- menus confusos;
- tela poluída;
- informações técnicas sem hierarquia.

Use:

- cards;
- painéis recolhíveis;
- navegação lateral;
- breadcrumbs;
- tooltips;
- badges;
- filtros;
- pesquisa global;
- comandos por teclado;
- autosave;
- feedback visual;
- histórico de desfazer/refazer;
- modo tela cheia;
- zoom;
- mini mapa;
- menus contextuais;
- estados vazios bem projetados;
- skeleton loading;
- mensagens de erro úteis;
- confirmações para ações críticas.

---

# 8. IDENTIDADE VISUAL

Crie uma identidade visual própria.

Sugestão de direção:

- fundo escuro ou claro com alto contraste;
- azul, violeta, ciano ou roxo como cores principais;
- verde para sucesso;
- amarelo para atenção;
- laranja para risco;
- vermelho para criticidade;
- cinza para informação neutra.

As cores de severidade devem ser acessíveis e não depender apenas da cor.

Use também:

- ícone;
- texto;
- padrão visual;
- nome da severidade.

Exemplo:

- Informativa;
- Baixa;
- Média;
- Alta;
- Crítica.

---

# 9. DASHBOARD INICIAL

O dashboard deve apresentar:

- playbooks recentes;
- playbooks em rascunho;
- playbooks aguardando aprovação;
- playbooks publicados;
- playbooks desatualizados;
- playbooks com validações pendentes;
- templates disponíveis;
- últimos exercícios tabletop;
- qualidade média dos playbooks;
- quantidade por categoria;
- quantidade por severidade;
- quantidade por framework;
- técnicas MITRE cobertas;
- lacunas de cobertura;
- revisões próximas;
- indicadores e métricas.

Adicionar filtros por:

- status;
- severidade;
- categoria;
- framework;
- responsável;
- time;
- fonte de alerta;
- tecnologia;
- data;
- ambiente;
- tag.

---

# 10. ESTRUTURA DO PLAYBOOK

Todo playbook deve poder conter:

## 10.1 Identificação

- ID;
- título;
- descrição;
- versão;
- status;
- autor;
- aprovador;
- proprietário;
- equipe;
- data de criação;
- última atualização;
- próxima revisão;
- classificação da informação;
- tags;
- idioma;
- ambiente;
- tecnologias relacionadas.

## 10.2 Objetivo

- problema tratado;
- resultado esperado;
- objetivo operacional;
- risco reduzido.

## 10.3 Escopo

- ambientes cobertos;
- ativos cobertos;
- usuários cobertos;
- plataformas cobertas;
- exclusões;
- limitações;
- dependências.

## 10.4 Gatilhos

- alerta SIEM;
- detecção EDR;
- relato de usuário;
- aviso externo;
- threat intelligence;
- alerta de firewall;
- comportamento anômalo;
- chamado;
- incidente relacionado;
- acionamento manual.

## 10.5 Dados de entrada

- alerta original;
- JSON original;
- full_log;
- data e hora;
- timezone;
- IPs;
- portas;
- protocolo;
- usuário;
- host;
- processo;
- arquivo;
- hash;
- URL;
- domínio;
- ativo;
- regra;
- decoder;
- severidade da fonte;
- criticidade do ativo;
- identificadores externos.

## 10.6 Papéis e responsabilidades

- SOC N1;
- SOC N2;
- SOC N3;
- DFIR;
- infraestrutura;
- redes;
- IAM;
- gestão;
- jurídico;
- privacidade;
- comunicação;
- fornecedor;
- responsável pelo ativo.

Permitir criação de matriz RACI.

## 10.7 Severidade e prioridade

Separar:

- severidade do SIEM;
- severidade da ferramenta;
- confiança da detecção;
- impacto;
- criticidade do ativo;
- prioridade operacional;
- risco calculado;
- evidência de comprometimento;
- resultado da ação;
- abrangência.

## 10.8 Fases

- preparação;
- detecção;
- triagem;
- validação;
- enriquecimento;
- investigação;
- contenção;
- erradicação;
- recuperação;
- monitoramento;
- encerramento;
- lições aprendidas.

## 10.9 Decisões

Permitir decisões como:

- o alerta é verdadeiro?
- a atividade foi bloqueada?
- o ativo é crítico?
- houve sucesso?
- houve transferência?
- há evidência de comprometimento?
- precisa de aprovação?
- existe risco de impacto?
- é necessário escalar?
- é possível encerrar?

## 10.10 Contenção

Cada ação de contenção deve possuir:

- descrição;
- responsável;
- aprovação;
- ferramenta;
- pré-requisito;
- risco;
- impacto;
- duração;
- validação;
- rollback;
- evidência gerada;
- SLA;
- tratamento de falha.

## 10.11 Erradicação

- remoção da causa;
- remoção de persistência;
- correção;
- atualização;
- redefinição de credenciais;
- reconstrução;
- revogação de sessões;
- limpeza;
- validação.

## 10.12 Recuperação

- retorno à operação;
- validação de integridade;
- monitoração reforçada;
- aceite do responsável;
- prazo de observação;
- critérios de sucesso.

## 10.13 Escalonamento

- critérios;
- nível;
- responsável;
- canal;
- SLA;
- mensagem;
- dados mínimos;
- aprovação;
- contato alternativo.

## 10.14 Comunicação

- comunicação técnica;
- comunicação executiva;
- comunicação ao usuário;
- comunicação ao responsável pelo ativo;
- comunicação ao jurídico;
- comunicação externa;
- frequência;
- classificação da informação.

## 10.15 Encerramento

- critérios obrigatórios;
- causa identificada;
- impacto validado;
- ativos identificados;
- contenção concluída;
- recuperação concluída;
- evidências anexadas;
- pendências registradas;
- responsáveis informados;
- lições aprendidas.

## 10.16 Métricas

- MTTD;
- MTTA;
- MTTC;
- MTTR;
- tempo até escalonamento;
- tempo de contenção;
- tempo de recuperação;
- falsos positivos;
- verdadeiros positivos;
- quantidade de ações manuais;
- quantidade de ações automáticas;
- taxa de sucesso;
- taxa de rollback;
- tempo gasto por equipe;
- quantidade de ativos afetados.

---

# 11. EDITOR VISUAL DRAG AND DROP

Esta é uma das áreas mais importantes do produto.

Implemente um editor visual completo de workflows com drag and drop.

O usuário deve conseguir arrastar blocos da biblioteca para uma área de trabalho.

## 11.1 Tipos de blocos

- Início;
- Fim;
- Gatilho;
- Receber alerta;
- Coletar dados;
- Consultar SIEM;
- Consultar EDR;
- Consultar firewall;
- Consultar Active Directory;
- Consultar API;
- Enriquecer IP;
- Enriquecer domínio;
- Enriquecer hash;
- Analisar arquivo;
- Analisar URL;
- Criar IoC;
- Criar ativo;
- Criar evidência;
- Criar tarefa;
- Decisão;
- Condição;
- Ação manual;
- Ação automática;
- Aprovação humana;
- Espera;
- Temporizador;
- SLA;
- Escalonamento;
- Notificação;
- E-mail;
- Webhook;
- Script;
- Comando;
- Integração;
- Subplaybook;
- Runbook;
- Contenção;
- Erradicação;
- Recuperação;
- Rollback;
- Validação;
- Encerrar como falso positivo;
- Encerrar como incidente;
- Encerrar como inconclusivo;
- Comentário;
- Nota;
- Evidência obrigatória;
- Marco da timeline.

## 11.2 Recursos do editor

- criar conexões entre blocos;
- arrastar e soltar;
- redimensionar;
- selecionar múltiplos;
- duplicar;
- copiar e colar;
- desfazer e refazer;
- agrupar;
- bloquear posição;
- alinhar;
- distribuir;
- zoom;
- zoom automático;
- mini mapa;
- snap to grid;
- atalhos de teclado;
- menu de contexto;
- cores por tipo;
- ícones por tipo;
- validação visual;
- destaques de erro;
- comentários;
- propriedades laterais;
- modo somente leitura;
- histórico de alterações;
- exportação em imagem;
- modo apresentação;
- modo execução;
- simulação passo a passo.

## 11.3 Conexões

As conexões devem suportar:

- sim;
- não;
- verdadeiro;
- falso;
- sucesso;
- falha;
- timeout;
- aprovado;
- recusado;
- inconclusivo;
- prioridade;
- condição customizada.

Permitir rótulos customizados.

## 11.4 Decisões

O bloco de decisão deve aceitar:

- pergunta;
- opções;
- condição;
- variável;
- operador;
- valor;
- resultado padrão;
- tratamento de erro.

Exemplo:

Pergunta:
“A ação do firewall foi Prevent?”

Condição:
`fw_action == "Prevent"`

Saídas:

- Sim → continuar investigação;
- Não → avaliar contenção;
- Campo ausente → solicitar validação humana.

## 11.5 Variáveis

Permitir variáveis como:

- `{{alert.id}}`;
- `{{rule.id}}`;
- `{{source.ip}}`;
- `{{destination.ip}}`;
- `{{asset.criticality}}`;
- `{{user.name}}`;
- `{{file.sha256}}`;
- `{{risk.score}}`;
- `{{event.raw}}`;
- `{{case.id}}`.

Criar autocomplete e navegador de variáveis.

---

# 12. EDITOR EM FORMATO DE PLANILHA

Criar uma área semelhante a uma planilha para etapas operacionais.

Colunas sugeridas:

- número;
- fase;
- título;
- descrição;
- tipo;
- responsável;
- aprovador;
- ferramenta;
- entrada;
- saída;
- condição;
- evidência;
- criticidade;
- SLA;
- rollback;
- automação;
- status;
- dependência;
- observação.

Recursos:

- editar células;
- redimensionar colunas;
- reordenar colunas;
- arrastar linhas;
- duplicar linhas;
- selecionar múltiplas linhas;
- preencher em massa;
- filtros;
- agrupamentos;
- congelar colunas;
- busca;
- ordenar;
- importar CSV;
- exportar CSV;
- copiar e colar do Excel;
- atalhos;
- validações;
- células com listas;
- campos obrigatórios;
- cores condicionais;
- histórico;
- desfazer e refazer.

Permitir alternar entre:

- visão visual;
- visão de planilha;
- visão de documento;
- visão de execução.

As alterações devem permanecer sincronizadas.

---

# 13. LINHA DO TEMPO

Criar uma timeline interativa.

Ela deve servir para:

- planejar o playbook;
- simular incidentes;
- registrar execução;
- realizar tabletop;
- analisar incidentes encerrados.

Cada item deve conter:

- horário;
- duração;
- fase;
- responsável;
- ação;
- decisão;
- evidência;
- resultado;
- status;
- comentário;
- anexo;
- relacionamento com outro evento.

Recursos:

- drag and drop;
- redimensionamento de duração;
- zoom temporal;
- agrupamento por equipe;
- agrupamento por ativo;
- agrupamento por fase;
- marcos;
- SLA;
- atrasos;
- caminho crítico;
- filtros;
- exportação;
- impressão.

---

# 14. MATRIZES

Criar editores para:

## 14.1 Matriz de severidade

Campos:

- confiança;
- impacto;
- criticidade;
- alcance;
- ação bloqueada ou permitida;
- comprometimento;
- dados envolvidos;
- prioridade resultante.

## 14.2 Matriz RACI

- tarefa;
- responsável;
- aprovador;
- consultado;
- informado.

## 14.3 Matriz de escalonamento

- condição;
- nível;
- equipe;
- canal;
- SLA;
- mensagem;
- substituto.

## 14.4 Matriz de evidências

- evidência;
- fonte;
- formato;
- obrigatória;
- preservação;
- hash;
- retenção;
- responsável.

## 14.5 Matriz de automação

- ação;
- automática;
- semiautomática;
- manual;
- aprovação;
- risco;
- rollback;
- timeout;
- auditoria.

---

# 15. TEMPLATES DE PLAYBOOK

Criar templates iniciais completos para:

1. Phishing.
2. Anexo malicioso.
3. URL maliciosa.
4. IP com reputação maliciosa.
5. Força bruta.
6. Falhas seguidas de autenticação bem-sucedida.
7. Conta comprometida.
8. Conta privilegiada comprometida.
9. Malware.
10. Ransomware.
11. Comunicação com C2.
12. Varredura de portas.
13. DoS.
14. DDoS.
15. Exfiltração.
16. Movimentação lateral.
17. Persistência.
18. Alteração de arquivo crítico.
19. Uso indevido de credenciais.
20. Detecção IPS.
21. Vulnerabilidade explorada.
22. Web shell.
23. Acesso a arquivo sensível.
24. Vazamento de dados.
25. Incidente em nuvem.

Cada template deve incluir:

- objetivo;
- escopo;
- gatilhos;
- dados de entrada;
- fluxo visual;
- decisões;
- tarefas;
- evidências;
- escalonamento;
- contenção;
- rollback;
- encerramento;
- métricas;
- referências.

Não criar templates vazios.

---

# 16. TEMPLATE ESPECÍFICO WAZUH + CHECK POINT + DFIR-IRIS

Criar um template baseado neste tipo de fluxo:

Check Point
→ Wazuh
→ n8n
→ enriquecimento
→ análise de IA
→ DFIR-IRIS

O template deve prever:

- JSON original;
- `full_log`;
- ID do alerta Wazuh;
- índice OpenSearch;
- ID do documento;
- regra;
- nível;
- decoder;
- agent;
- manager;
- origem;
- destino;
- portas;
- protocolo;
- ação;
- política;
- regra do firewall;
- Log UID;
- Session ID;
- Rule UID;
- proteção IPS;
- CVE;
- MITRE;
- severidade;
- confiança;
- impacto de desempenho;
- enriquecimento;
- análise de IA;
- validação humana.

Separar claramente:

- dados da fonte;
- dados normalizados;
- enriquecimento externo;
- classificação do SOC;
- análise de IA;
- conclusão humana.

---

# 17. EVIDÊNCIAS E LOGS

O sistema deve reforçar estas regras:

- nunca descartar o log original;
- nunca substituir o evento original por resumo de IA;
- preservar JSON e full log;
- registrar a fonte de cada campo;
- registrar timestamps;
- registrar timezone;
- registrar hash da evidência;
- registrar alterações;
- registrar quem acessou;
- registrar quem executou ações;
- registrar resultados;
- registrar rollback.

Criar um catálogo de evidências.

Tipos:

- log;
- JSON;
- arquivo;
- captura;
- hash;
- memória;
- imagem;
- e-mail;
- cabeçalho;
- URL;
- IP;
- domínio;
- processo;
- comando;
- timeline;
- ticket;
- relatório;
- alerta;
- arquivo PCAP.

---

# 18. IoCs E ATIVOS

Criar editores separados para:

## IoCs

- IP;
- domínio;
- URL;
- hash;
- e-mail;
- arquivo;
- CVE;
- User-Agent;
- processo;
- registry key;
- mutex;
- certificado.

## Ativos

- IP;
- hostname;
- tipo;
- ambiente;
- criticidade;
- proprietário;
- equipe;
- localização;
- sistema operacional;
- serviço;
- exposição;
- tags.

Não tratar automaticamente IP interno como IoC hostil.

---

# 19. RUNBOOKS

Permitir associar runbooks aos passos.

Exemplos:

- bloquear IP no Check Point;
- bloquear IP no A10;
- bloquear IP no iptables;
- localizar evento no Wazuh;
- consultar Log UID no Check Point;
- desabilitar conta;
- revogar sessão;
- isolar endpoint;
- coletar evidência;
- consultar AbuseIPDB;
- consultar VirusTotal;
- abrir caso no DFIR-IRIS.

Cada runbook deve conter:

- objetivo;
- pré-requisitos;
- acesso necessário;
- comando;
- parâmetros;
- validação;
- resultado esperado;
- risco;
- impacto;
- rollback;
- tratamento de erro;
- evidência;
- responsável;
- aprovação.

Não armazenar segredos no texto.

---

# 20. VALIDAÇÃO AUTOMÁTICA

Criar um motor de validação do playbook.

Ele deve detectar:

- objetivo vazio;
- escopo vazio;
- ausência de gatilho;
- ausência de responsável;
- decisão sem saída;
- etapa sem próxima ação;
- fluxo sem início;
- fluxo sem encerramento;
- bloco desconectado;
- ação crítica sem aprovação;
- ação de contenção sem rollback;
- comando sem validação;
- automação sem tratamento de erro;
- evidência sem fonte;
- IoC sem tipo;
- ativo sem criticidade;
- severidade sem critérios;
- SLA ausente;
- campo obrigatório vazio;
- uso de credenciais no texto;
- informação sensível exposta;
- análise de IA tratada como evidência;
- alerta sem log original;
- encerramento sem critérios;
- playbook sem data de revisão.

Gerar:

- pontuação;
- nível de maturidade;
- erros;
- avisos;
- sugestões;
- checklist de aprovação.

Exemplo de maturidade:

- Inicial;
- Básico;
- Operacional;
- Padronizado;
- Automatizável;
- Maduro.

---

# 21. ASSISTENTE DE IA

Criar uma camada opcional de IA.

A IA pode:

- sugerir etapas;
- sugerir decisões;
- sugerir evidências;
- sugerir perguntas;
- revisar texto;
- criar resumo;
- relacionar MITRE;
- identificar lacunas;
- explicar campos;
- converter texto em fluxo;
- converter fluxo em Markdown;
- criar um rascunho de playbook;
- sugerir métricas;
- gerar dados fictícios;
- explicar o playbook para iniciantes.

A IA não deve:

- remover o log original;
- afirmar comprometimento sem evidência;
- executar contenção crítica sozinha;
- encerrar alerta automaticamente sem política;
- inventar campos;
- inventar CVEs;
- inventar IDs MITRE;
- tratar enriquecimento como evidência primária.

Toda saída de IA deve mostrar:

- modelo;
- horário;
- versão do prompt;
- status;
- confiança;
- validação humana;
- fonte utilizada;
- limitações.

---

# 22. EXPORTAÇÃO

A exportação é obrigatória.

## 22.1 Markdown

Exportar um arquivo `.md` completo e bem formatado.

Deve conter:

- capa;
- sumário;
- metadados;
- objetivo;
- escopo;
- gatilhos;
- papéis;
- matriz de severidade;
- fluxo;
- etapas;
- decisões;
- evidências;
- contenção;
- rollback;
- escalonamento;
- comunicação;
- encerramento;
- métricas;
- referências;
- histórico de versões.

O Markdown deve ser compatível com:

- GitHub;
- GitLab;
- Obsidian;
- Notion;
- VS Code;
- MkDocs;
- Docusaurus.

Quando possível, exportar o fluxo como Mermaid.

## 22.2 JSON

Exportar:

- conteúdo;
- posições dos blocos;
- conexões;
- configurações;
- versões;
- variáveis;
- metadados;
- validações.

## 22.3 Outros formatos desejáveis

- PDF;
- HTML;
- CSV;
- imagem PNG;
- SVG;
- Mermaid;
- BPMN;
- CACAO;
- pacote ZIP;
- relatório executivo;
- checklist operacional.

Se algum formato não for implementado na primeira versão, documente claramente no roadmap.

---

# 23. IMPORTAÇÃO

Permitir importar:

- JSON do próprio sistema;
- Markdown;
- CSV;
- template;
- fluxo Mermaid;
- exemplo Wazuh;
- exemplo DFIR-IRIS.

A importação deve:

- validar;
- mostrar prévia;
- indicar conflitos;
- permitir escolher o que importar;
- não sobrescrever silenciosamente;
- registrar a origem;
- preservar o original.

---

# 24. VERSIONAMENTO

Implementar:

- rascunho;
- revisão;
- aprovação;
- publicação;
- arquivamento;
- restauração;
- comparação entre versões;
- diff;
- comentários;
- changelog;
- autor;
- data;
- motivo da alteração.

Status sugeridos:

- Draft;
- Under Review;
- Approved;
- Published;
- Deprecated;
- Archived.

---

# 25. EXERCÍCIO TABLETOP

Criar um modo tabletop.

O usuário deve conseguir:

- escolher um playbook;
- gerar um cenário;
- iniciar cronômetro;
- seguir etapas;
- registrar decisões;
- simular indisponibilidade de ferramenta;
- simular falha de comunicação;
- simular falso positivo;
- simular impacto;
- registrar participantes;
- registrar observações;
- comparar esperado versus executado;
- gerar relatório;
- criar plano de melhoria.

---

# 26. MODO EXECUÇÃO

Criar uma visualização para execução controlada.

Ela deve:

- destacar a etapa atual;
- mostrar pré-requisitos;
- mostrar evidências necessárias;
- permitir concluir tarefa;
- registrar responsável;
- registrar horário;
- solicitar aprovação;
- abrir runbook;
- anexar evidência;
- executar simulação;
- mostrar próximos caminhos;
- bloquear ações sem aprovação;
- permitir rollback;
- registrar auditoria.

Na primeira versão, ações reais podem ser simuladas.

Não executar comandos reais em sistemas corporativos sem configuração e autorização explícitas.

---

# 27. ARQUITETURA TÉCNICA

Pesquise e escolha uma stack moderna.

Sugestão inicial:

## Frontend

- React;
- TypeScript;
- Vite ou Next.js;
- Tailwind CSS;
- biblioteca de componentes acessível;
- React Flow ou biblioteca equivalente;
- dnd-kit;
- TanStack Table;
- Zustand ou Redux Toolkit;
- React Hook Form;
- Zod;
- Markdown renderer;
- Mermaid.

## Backend futuro ou opcional

- Node.js;
- TypeScript;
- NestJS, Fastify ou Express;
- PostgreSQL;
- Prisma;
- Redis;
- armazenamento S3 compatível;
- autenticação Microsoft Entra ID ou OIDC;
- logs de auditoria.

A IA pode escolher alternativas melhores, desde que:

- justifique;
- use tecnologias mantidas;
- não aumente complexidade sem necessidade;
- facilite execução local;
- facilite deploy;
- mantenha tipagem;
- permita testes;
- tenha boa documentação.

---

# 28. FUNCIONAMENTO OFFLINE

A primeira versão deve funcionar localmente.

Deve permitir:

- criar playbooks;
- editar;
- salvar;
- importar;
- exportar;
- usar templates;
- usar drag and drop;
- fechar e abrir o navegador;
- manter dados localmente.

Usar:

- IndexedDB;
- armazenamento local;
- ou outra solução adequada.

Adicionar:

- backup;
- restauração;
- limpeza;
- confirmação antes de excluir;
- aviso sobre armazenamento local.

Preparar a arquitetura para backend futuro.

---

# 29. PWA

Preparar a aplicação como PWA.

Incluir:

- manifest;
- ícones;
- service worker;
- instalação;
- modo offline;
- atualização segura;
- tela de carregamento;
- fallback offline.

---

# 30. SEGURANÇA

Aplicar:

- validação de entrada;
- sanitização;
- proteção contra XSS;
- proteção de Markdown;
- não executar scripts importados;
- limite de tamanho;
- controle de anexos;
- criptografia futura;
- segregação de dados;
- auditoria;
- least privilege;
- não expor segredos;
- Content Security Policy;
- tratamento seguro de URLs;
- dependências atualizadas.

Criar modelo de ameaças do próprio sistema.

---

# 31. ACESSIBILIDADE

Atender boas práticas WCAG.

Incluir:

- navegação por teclado;
- foco visível;
- contraste;
- labels;
- ARIA quando necessário;
- leitores de tela;
- zoom;
- redução de movimento;
- mensagens não dependentes de cor;
- componentes acessíveis.

O drag and drop deve ter alternativa por teclado.

---

# 32. RESPONSIVIDADE

O desktop será a experiência principal.

Também deve funcionar em:

- notebook;
- tablet;
- celular.

Em telas menores:

- permitir visualização;
- edição simples;
- aprovação;
- comentários;
- checklist;
- execução.

O editor visual completo pode usar modo simplificado no celular.

---

# 33. DADOS DE DEMONSTRAÇÃO

Criar dados fictícios realistas.

Nunca utilizar dados corporativos reais.

Adicionar exemplos:

- alerta Wazuh;
- alerta Check Point;
- phishing;
- malware;
- força bruta;
- IP malicioso;
- ransomware;
- DDoS.

Adicionar aviso visível:

“Ambiente de demonstração — dados fictícios.”

---

# 34. DOCUMENTAÇÃO

Criar:

- README;
- guia de instalação;
- guia de uso;
- guia para iniciantes;
- guia avançado;
- arquitetura;
- modelo de dados;
- decisões técnicas;
- segurança;
- roadmap;
- changelog;
- licenciamento;
- contribuição;
- testes;
- troubleshooting.

Criar pasta:

docs/

Com arquivos como:

- PROJECT_SPEC.md;
- ARCHITECTURE.md;
- BEST_PRACTICES.md;
- DATA_MODEL.md;
- SECURITY.md;
- UI_UX.md;
- PLAYBOOK_SCHEMA.md;
- EXPORT_FORMATS.md;
- ROADMAP.md;
- RESEARCH.md;
- SOURCES.md.

---

# 35. TESTES

Criar testes para:

- criação de playbook;
- edição;
- drag and drop;
- conexões;
- desfazer/refazer;
- salvamento;
- importação;
- exportação Markdown;
- exportação JSON;
- templates;
- validação;
- versão;
- segurança;
- acessibilidade;
- responsividade.

Executar:

- lint;
- typecheck;
- testes unitários;
- testes de integração;
- build;
- auditoria de dependências.

---

# 36. CRITÉRIOS DE ACEITE

O projeto somente pode ser considerado concluído quando:

1. Abrir sem erros.
2. Possuir UI moderna.
3. Possuir tema claro e escuro.
4. Possuir dashboard.
5. Permitir criar playbook.
6. Permitir editar playbook.
7. Possuir assistente guiado.
8. Possuir editor drag and drop.
9. Permitir conectar blocos.
10. Permitir editar propriedades.
11. Permitir desfazer/refazer.
12. Possuir visão de planilha.
13. Possuir timeline.
14. Possuir matrizes.
15. Possuir templates completos.
16. Possuir validação automática.
17. Salvar localmente.
18. Importar JSON.
19. Exportar JSON.
20. Exportar Markdown.
21. Markdown possuir estrutura profissional.
22. Preservar posições dos blocos.
23. Possuir modo iniciante.
24. Possuir modo avançado.
25. Possuir documentação.
26. Possuir dados fictícios.
27. Build passar.
28. Testes principais passarem.
29. Não possuir botões falsos.
30. Não possuir funções sem explicação.

---

# 37. NÃO FAZER

Não fazer:

- página apenas estática;
- landing page sem aplicação;
- botões sem função;
- dados falsos apresentados como reais;
- formulário gigante sem organização;
- fluxo visual apenas como imagem;
- drag and drop apenas decorativo;
- exportação quebrada;
- salvar somente em memória;
- excluir conteúdo sem confirmação;
- misturar plano, playbook e runbook;
- depender totalmente de IA;
- inventar evidências;
- remover logs;
- executar contenção real;
- copiar visual do IBM SOAR;
- copiar marcas;
- expor segredos;
- criar dependências desnecessárias;
- usar bibliotecas abandonadas;
- entregar apenas mockup;
- afirmar que algo foi testado sem executar os testes.

---

# 38. PROCESSO DE DESENVOLVIMENTO

Antes de alterar código:

1. Inspecione todos os arquivos fornecidos.
2. Analise o protótipo existente, caso seja anexado.
3. Analise a imagem de referência.
4. Identifique o que pode ser preservado.
5. Pesquise referências atuais.
6. Defina arquitetura.
7. Defina modelo de dados.
8. Defina componentes.
9. Defina fases.
10. Implemente progressivamente.

Se houver um projeto existente:

- não sobrescreva sem analisar;
- não descarte funcionalidades;
- liste problemas;
- apresente plano de migração;
- preserve dados;
- documente mudanças.

---

# 39. FASES SUGERIDAS

## FASE 1 — Pesquisa e especificação

- pesquisa;
- fontes;
- análise de concorrentes;
- requisitos;
- modelo de dados;
- arquitetura;
- wireframes;
- decisões técnicas.

## FASE 2 — Fundação

- projeto;
- tema;
- layout;
- navegação;
- componentes;
- IndexedDB;
- modelos.

## FASE 3 — Editor de playbook

- formulário;
- seções;
- modo iniciante;
- modo avançado;
- autosave.

## FASE 4 — Drag and drop

- canvas;
- blocos;
- conexões;
- propriedades;
- undo/redo;
- validação.

## FASE 5 — Planilha e timeline

- tabela;
- filtros;
- edição;
- timeline;
- sincronização.

## FASE 6 — Templates

- phishing;
- IP malicioso;
- malware;
- força bruta;
- IPS;
- ransomware.

## FASE 7 — Exportação

- Markdown;
- JSON;
- Mermaid;
- CSV;
- impressão.

## FASE 8 — Validação e qualidade

- motor de regras;
- score;
- maturidade;
- checklist.

## FASE 9 — Tabletop e execução

- simulação;
- cronômetro;
- tarefas;
- evidências;
- relatório.

## FASE 10 — Testes e documentação

- testes;
- acessibilidade;
- segurança;
- build;
- documentação.

---

# 40. ENTREGA ESPERADA

Ao final, entregue:

1. Resumo do projeto.
2. Pesquisa realizada.
3. Fontes consultadas.
4. Arquitetura escolhida.
5. Tecnologias e justificativas.
6. Estrutura de diretórios.
7. Código funcional.
8. Instruções de execução.
9. Dados de demonstração.
10. Templates.
11. Testes.
12. Resultado do build.
13. Limitações.
14. Roadmap.
15. Arquivos alterados.
16. Status Git.
17. Sugestão de commit.
18. Checklist de aceite.

---

# 41. FORMATO DA RESPOSTA DA IA

Não responda apenas com ideias.

Comece apresentando:

- entendimento do problema;
- pesquisa;
- arquitetura;
- plano de execução.

Depois implemente o projeto.

Quando houver acesso a arquivos e terminal:

- crie os arquivos;
- execute;
- teste;
- corrija erros;
- gere a versão final.

Ao finalizar, mostre:

- o que foi criado;
- como executar;
- o que foi validado;
- o que ficou pendente;
- onde estão os arquivos;
- comandos utilizados;
- próximos passos.

Não diga que algo está pronto se ainda for apenas uma proposta.

---

# 42. LIBERDADE PARA MELHORIAS

Você tem liberdade para:

- pesquisar ferramentas melhores;
- melhorar a arquitetura;
- melhorar o nome;
- acrescentar funcionalidades úteis;
- propor padrões adicionais;
- melhorar UI e UX;
- melhorar acessibilidade;
- melhorar segurança;
- melhorar exportação;
- criar novos templates;
- criar novas visualizações;
- propor integração futura.

Porém:

- não remova os requisitos centrais;
- não simplifique o sistema para uma landing page;
- não substitua drag and drop por formulário;
- não remova exportação Markdown;
- não remova persistência local;
- não remova validações;
- não remova documentação;
- não remova o modo para iniciantes.

---

# RESULTADO FINAL DESEJADO

O resultado deve ser uma plataforma visual e profissional para criação de playbooks de SOC, semelhante em maturidade a uma combinação de:

- editor de workflow;
- editor de documentação;
- planilha operacional;
- timeline de incidentes;
- biblioteca de templates;
- ferramenta de tabletop;
- validador de qualidade;
- preparação para SOAR.

Ela deve ser fácil para quem está começando, mas tecnicamente útil para analistas experientes.

Priorize qualidade real, usabilidade, segurança, rastreabilidade e funcionamento completo.