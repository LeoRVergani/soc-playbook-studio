Perfeito. Esses dois itens precisam ficar como **requisitos obrigatórios e testáveis**, porque não basta os pontos aparecerem visualmente: o usuário deve conseguir criar uma conexão real entre os blocos.

Acrescente o bloco abaixo ao prompt mestre, preferencialmente logo após a seção **11 — Editor Visual Drag and Drop**:

````markdown
# REQUISITO CRÍTICO — CONEXÕES REAIS ENTRE OS BLOCOS

No protótipo anterior, os blocos possuíam pontos visuais, mas não era possível
ligá-los. Isso não pode acontecer nesta implementação.

Os pontos de conexão devem ser totalmente funcionais.

## 1. Criação das conexões

Cada bloco deve possuir conectores visíveis, também chamados de:

- handles;
- ports;
- pontos de entrada;
- pontos de saída.

O usuário deve conseguir:

1. Posicionar o cursor sobre um ponto de saída.
2. Clicar e segurar.
3. Arrastar uma linha até o ponto de entrada de outro bloco.
4. Soltar o botão do mouse.
5. Criar uma conexão persistente com uma seta indicando a direção do fluxo.

A conexão deve aparecer durante o arraste como uma prévia visual.

Não criar apenas círculos decorativos nos blocos.

## 2. Setas e direção do fluxo

Toda conexão deve possuir:

- linha visível;
- seta indicando a direção;
- origem;
- destino;
- identificador único;
- tipo;
- rótulo opcional;
- condição opcional;
- estilo visual consistente.

Exemplo:

```text
Receber alerta ──────────▶ Validar alerta
````

Em decisões:

```text
                         ┌── Sim ──▶ Investigar incidente
Alerta verdadeiro? ──────┤
                         └── Não ──▶ Encerrar falso positivo
```

As setas devem continuar corretamente conectadas quando os blocos forem
movidos.

## 3. Tipos de conexão

Permitir conexões com os seguintes resultados:

* Próximo;
* Sim;
* Não;
* Verdadeiro;
* Falso;
* Sucesso;
* Falha;
* Erro;
* Timeout;
* Aprovado;
* Recusado;
* Inconclusivo;
* Escalar;
* Encerrar;
* Rollback;
* Condição personalizada.

O usuário deve poder editar o texto mostrado sobre a seta.

Exemplos:

```text
fw_action == "Prevent"
risk_score >= 80
asset_criticality == "critical"
analysis_status == "failed"
```

## 4. Criação facilitada

Além de arrastar entre os conectores, disponibilizar:

* botão “Conectar” no menu do bloco;
* conexão por teclado;
* conexão por menu contextual;
* criação rápida de um novo bloco a partir de uma saída;
* sugestão dos blocos compatíveis;
* criação automática da seta ao adicionar o novo bloco.

Exemplo:

Ao clicar no `+` da saída “Não” de uma decisão, abrir um menu:

* Adicionar investigação;
* Adicionar contenção;
* Adicionar aprovação;
* Adicionar escalonamento;
* Adicionar encerramento;
* Adicionar bloco personalizado.

Após a escolha, criar o bloco e conectá-lo automaticamente.

## 5. Edição das conexões

O usuário deve conseguir:

* selecionar uma seta;
* alterar o rótulo;
* alterar a condição;
* alterar a cor conforme o tipo;
* alterar o estilo;
* inverter a direção;
* trocar a origem;
* trocar o destino;
* reconectar arrastando uma das extremidades;
* adicionar pontos intermediários;
* excluir a conexão;
* duplicar;
* copiar;
* desfazer;
* refazer.

Ao clicar em uma conexão, abrir um painel lateral com:

* origem;
* destino;
* resultado;
* condição;
* prioridade;
* descrição;
* tratamento de erro;
* caminho padrão;
* observações.

## 6. Exclusão

Permitir excluir uma conexão por:

* tecla Delete;
* tecla Backspace;
* menu de contexto;
* botão de lixeira no painel lateral.

A exclusão deve:

* remover apenas a conexão selecionada;
* não excluir os blocos;
* permitir desfazer;
* solicitar confirmação somente quando houver risco de remover várias conexões.

## 7. Validações do fluxo

O sistema deve detectar:

* bloco sem entrada quando deveria possuir entrada;
* bloco sem saída;
* conexão apontando para bloco inexistente;
* decisão sem caminho “Sim”;
* decisão sem caminho “Não”;
* saída duplicada;
* ciclo não intencional;
* bloco isolado;
* conexão inválida;
* caminho sem encerramento;
* conexão sem condição quando obrigatória;
* ação crítica sem caminho de falha;
* automação sem tratamento de timeout;
* contenção sem caminho de rollback.

Mostrar o erro diretamente no canvas e também no painel de qualidade.

## 8. Persistência

As conexões devem ser preservadas ao:

* salvar;
* fechar o navegador;
* abrir novamente;
* exportar JSON;
* importar JSON;
* duplicar o playbook;
* criar nova versão;
* alternar entre modo claro e escuro;
* alternar entre visão visual, planilha e documento.

O JSON deve armazenar pelo menos:

```json
{
  "edges": [
    {
      "id": "edge-validation-investigation",
      "source": "node-validation",
      "sourceHandle": "output-yes",
      "target": "node-investigation",
      "targetHandle": "input",
      "type": "smoothstep",
      "label": "Sim",
      "condition": "alert.validated === true",
      "animated": false
    }
  ]
}
```

## 9. Exportação do fluxo

As conexões devem ser exportadas para Markdown em formato Mermaid.

Exemplo:

```mermaid
flowchart TD
    A[Receber alerta] --> B{Alerta verdadeiro?}
    B -->|Sim| C[Investigar]
    B -->|Não| D[Encerrar como falso positivo]
    C --> E{Contenção necessária?}
    E -->|Sim| F[Solicitar aprovação]
    E -->|Não| G[Continuar monitoramento]
```

Também permitir exportação do fluxo em:

* PNG;
* SVG;
* JSON;
* Mermaid;
* HTML;
* PDF, quando implementado.

## 10. Biblioteca recomendada

Pesquisar e utilizar uma biblioteca madura para conexões visuais, como:

* React Flow;
* XYFlow;
* Rete.js;
* JointJS;
* LogicFlow;
* biblioteca equivalente mantida e adequada ao projeto.

Não implementar conexões complexas manualmente com elementos HTML simples
quando uma biblioteca mantida fornecer suporte melhor.

Justificar a escolha da biblioteca.

## 11. Critérios obrigatórios de aceite das conexões

A funcionalidade somente estará concluída quando for demonstrado que:

1. Um bloco pode ser conectado a outro.
2. A linha aparece durante o arraste.
3. A conexão possui uma seta.
4. A seta permanece ligada ao mover os blocos.
5. A conexão pode ser selecionada.
6. O rótulo pode ser editado.
7. Uma extremidade pode ser reconectada.
8. A conexão pode ser excluída.
9. Desfazer restaura a conexão excluída.
10. Refazer remove novamente a conexão.
11. A conexão permanece após recarregar a página.
12. A conexão aparece no JSON exportado.
13. A conexão reaparece ao importar o JSON.
14. A conexão é convertida para Mermaid no Markdown.
15. As decisões aceitam caminhos diferentes.
16. A funcionalidade possui teste automatizado.

Não considerar concluído apenas porque os pontos e linhas aparecem na tela.

````

## Campos dinâmicos com botões `+` e `−`

Inclua também esta seção:

```markdown
# REQUISITO CRÍTICO — ADIÇÃO E EXCLUSÃO DINÂMICA DE CAMPOS

O usuário deve ter liberdade para adaptar o playbook ao ambiente dele.

Nenhuma seção importante deve ficar limitada a uma quantidade fixa de campos,
itens, tarefas, decisões, evidências ou responsáveis.

## 1. Botões de adicionar e remover

Campos repetíveis devem possuir controles claros:

- `+` para adicionar;
- `−` para remover;
- duplicar;
- reordenar;
- arrastar;
- recolher;
- expandir.

Os botões devem possuir:

- tooltip;
- texto acessível;
- estado de foco;
- suporte a teclado;
- tamanho adequado;
- confirmação quando necessário.

Não usar apenas o símbolo sem indicar sua função para leitores de tela.

Exemplo visual:

```text
Evidências necessárias                           [+ Adicionar]

┌─────────────────────────────────────────────────────────────┐
│ Tipo: Log bruto                                             │
│ Fonte: Wazuh                                                │
│ Obrigatório: Sim                               [Duplicar] [−]│
└─────────────────────────────────────────────────────────────┘
````

## 2. Seções que devem permitir adicionar e remover itens

Implementar `+` e `−` em:

* objetivos;
* escopos;
* exclusões;
* gatilhos;
* fontes de alerta;
* campos de entrada;
* regras;
* condições;
* decisões;
* opções de uma decisão;
* tarefas;
* subtarefas;
* responsáveis;
* aprovadores;
* equipes;
* contatos;
* ferramentas;
* integrações;
* ativos;
* IoCs;
* evidências;
* anexos;
* links;
* referências;
* fases;
* ações de triagem;
* ações de investigação;
* ações de contenção;
* ações de erradicação;
* ações de recuperação;
* ações de rollback;
* critérios de escalonamento;
* critérios de encerramento;
* métricas;
* SLAs;
* variáveis;
* tags;
* campos personalizados;
* blocos do workflow;
* linhas da planilha;
* eventos da timeline;
* colunas personalizadas;
* templates;
* runbooks relacionados.

## 3. Campos personalizados

Em cada seção, incluir:

```text
+ Adicionar campo personalizado
```

Ao clicar, permitir escolher:

* nome;
* descrição;
* tipo;
* obrigatoriedade;
* valor padrão;
* ajuda;
* grupo;
* ordem;
* validação;
* visibilidade;
* origem do dado.

Tipos suportados:

* texto curto;
* texto longo;
* número;
* percentual;
* data;
* data e hora;
* duração;
* seleção única;
* múltipla seleção;
* sim/não;
* checkbox;
* URL;
* IP;
* domínio;
* e-mail;
* hash;
* CVE;
* usuário;
* ativo;
* IoC;
* arquivo;
* JSON;
* código;
* Markdown;
* expressão;
* variável;
* referência;
* campo calculado.

## 4. Exclusão segura

Ao clicar em `−`, considerar o contexto.

### Campo vazio sem dependências

Excluir imediatamente e permitir desfazer.

### Campo preenchido

Mostrar confirmação:

```text
Excluir este campo?

O conteúdo preenchido será removido.

[Cancelar] [Excluir]
```

### Campo usado no fluxo

Mostrar aviso:

```text
Este campo é utilizado em:

- Decisão “Alerta é crítico?”
- Condição `risk_score >= 80`
- Bloco “Solicitar aprovação”

A exclusão poderá invalidar o fluxo.
```

Oferecer:

* Cancelar;
* Excluir e manter referências quebradas;
* Excluir e remover referências;
* Substituir por outro campo.

## 5. Reordenação

Todos os itens repetíveis devem poder ser reorganizados por drag and drop.

Exemplo:

```text
⠿ 1. Confirmar origem do alerta
⠿ 2. Validar ação do firewall
⠿ 3. Consultar reputação
⠿ 4. Correlacionar outros eventos
```

Ao mover um item:

* atualizar a numeração;
* preservar os dados;
* preservar as referências;
* registrar no histórico;
* permitir desfazer.

## 6. Adição no fluxo visual

Cada bloco deve possuir botões de adição contextual.

Exemplo:

```text
┌──────────────────────────┐
│ Validar alerta           │
│                          │
│ Entrada ●                │
│                          │
│ Saída  ● ─────────────▶  │
│                          │
│ [+ Campo] [+ Saída] [−]  │
└──────────────────────────┘
```

Permitir:

* `+ Campo`;
* `+ Entrada`;
* `+ Saída`;
* `+ Condição`;
* `+ Evidência`;
* `+ Tarefa`;
* `+ Próximo bloco`;
* `− Remover bloco`.

Em blocos de decisão:

```text
+ Adicionar opção
```

Exemplo:

* Sim;
* Não;
* Inconclusivo;
* Timeout;
* Campo ausente;
* Opção personalizada.

Cada opção deve criar um conector de saída próprio.

## 7. Adição na planilha

A visão em formato de planilha deve possuir:

* `+ Linha`;
* `+ Coluna`;
* `− Linha`;
* `− Coluna`;
* duplicar linha;
* inserir acima;
* inserir abaixo;
* preenchimento em massa;
* reordenação;
* ocultar coluna;
* restaurar coluna;
* congelar coluna.

A exclusão de coluna deve verificar se ela está sendo usada:

* no workflow;
* no Markdown;
* em validações;
* em variáveis;
* em templates;
* em regras de automação.

## 8. Adição na timeline

A timeline deve possuir:

* `+ Evento`;
* `+ Marco`;
* `+ Evidência`;
* `+ Decisão`;
* `+ Ação`;
* `− Remover`.

O usuário deve conseguir arrastar um evento para mudar:

* horário;
* ordem;
* fase;
* equipe;
* agrupamento.

## 9. Integração com exportação

Campos adicionados pelo usuário devem aparecer automaticamente em:

* salvamento local;
* JSON;
* Markdown;
* impressão;
* comparação de versões;
* histórico;
* modo de execução;
* templates;
* backup.

Não descartar campos personalizados durante exportação ou importação.

## 10. Critérios obrigatórios de aceite

A funcionalidade somente estará concluída quando:

1. O botão `+` adicionar um novo item real.
2. O botão `−` remover o item correto.
3. A exclusão puder ser desfeita.
4. Os itens puderem ser reordenados.
5. Campos personalizados puderem ser criados.
6. Campos personalizados puderem ser editados.
7. Campos personalizados puderem ser excluídos.
8. As informações permanecerem após recarregar a página.
9. Os campos aparecerem no JSON exportado.
10. Os campos aparecerem no Markdown.
11. Os campos reaparecerem após importação.
12. Campos usados em condições gerarem aviso antes da exclusão.
13. A funcionalidade funcionar por teclado.
14. Existirem testes automatizados.

Não considerar concluído quando o `+` e o `−` forem apenas elementos visuais
ou quando funcionarem somente em uma única seção.

````

## Acrescente também aos critérios gerais de aceite

```markdown
31. Os conectores dos blocos devem ser funcionais.
32. Deve ser possível criar setas arrastando um ponto até outro.
33. As setas devem permanecer conectadas ao mover os blocos.
34. Deve ser possível editar, reconectar e excluir as setas.
35. Decisões devem criar uma saída independente para cada opção.
36. O fluxo deve ser exportado em Mermaid no Markdown.
37. Todas as listas principais devem possuir botão de adicionar.
38. Todos os itens removíveis devem possuir botão de excluir.
39. Itens repetíveis devem permitir reordenação por drag and drop.
40. Campos personalizados devem ser preservados na exportação e importação.
41. O sistema deve permitir desfazer e refazer adições e exclusões.
42. Nenhum botão `+`, `−` ou conector pode ser apenas decorativo.
````

E acrescente em **NÃO FAZER**:

```markdown
- não exibir pontos de conexão que não funcionam;
- não desenhar linhas sem permitir interação;
- não usar setas como elementos estáticos;
- não perder conexões ao mover os blocos;
- não perder conexões após atualizar a página;
- não limitar decisões somente a “Sim” e “Não”;
- não criar botões `+` e `−` decorativos;
- não fixar a quantidade de campos;
- não excluir campos preenchidos silenciosamente;
- não perder campos personalizados durante exportação;
- não deixar conexões ou referências quebradas sem aviso;
```

Com isso, a outra IA fica obrigada a entregar um editor realmente funcional: **arrasta a seta de um bloco ao outro, conecta, reconecta, exclui, adiciona saídas e cria ou remove campos dinamicamente**.
