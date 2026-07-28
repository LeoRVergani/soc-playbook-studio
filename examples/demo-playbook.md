# Tratamento de IP potencialmente malicioso

> **ID:** PB-SOC-001  
> **Versão:** 1.0.0  
> **Status:** Draft  
> **Classificação:** Uso interno  
> **Responsável:** SOC  
> **Gerado em:** 27/07/2026, 15:55:43

## Sumário

1. Objetivo
2. Escopo
3. Gatilhos e entradas
4. Papéis e responsabilidades
5. Fluxo visual
6. Matriz operacional
7. Evidências, IoCs e ativos
8. Encerramento e métricas
9. Validação

## 1. Objetivo

- Padronizar triagem, investigação, contenção e documentação sem substituir a evidência original.

## 2. Escopo

- Alertas de rede originados no Wazuh e encaminhados ao DFIR-IRIS por automação.

### Exclusões

- Scanners corporativos autorizados e atividades previamente aprovadas.

## 3. Gatilhos e entradas

### Gatilhos

- Alerta de comunicação com IP de reputação maliciosa ou detecção de IPS.

### Dados obrigatórios de entrada

- JSON original do alerta
- full_log
- IDs da fonte e timestamps com timezone
- origem, destino, portas e ação

## 4. Papéis e responsabilidades

| Papel | Responsabilidade | Autoridade de contenção | Canal |
| --- | --- | --- | --- |
| SOC N1 | Triagem, validação inicial e registro | Não | DFIR-IRIS |
| SOC N2 | Investigação aprofundada e recomendação | Não | Caso e canal técnico |
| Coordenação | Autorizar ações de maior impacto | Sim | Canal de incidente |

## 5. Fluxo visual

```mermaid
flowchart LR
    N1([Alerta recebido])
    N2[Validar alerta e preservar log bruto]
    N3{O alerta é verdadeiro e relevante?}
    N4[Enriquecer e investigar]
    N5([Encerrar como falso positivo])
    N6[Executar contenção aprovada]
    N7([Documentar e encerrar])
    N1 -->|Próximo| N2
    N2 -->|Validado| N3
    N3 -->|Sim| N4
    N3 -->|Não| N5
    N4 -->|Contenção necessária| N6
    N6 -->|Concluído| N7
```

## 6. Matriz operacional

| Fase | Ação | Responsável | Ferramenta | Entrada | Resultado esperado | Aprovação | Rollback | SLA |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Triagem | Preservar alerta original | SOC N1 | Wazuh / DFIR-IRIS | JSON e full_log | Evidência íntegra | Não | N/A | 10 min |
| Investigação | Correlacionar origem e destino | SOC N2 | Wazuh / Check Point | IoCs e ativo | Contexto validado | Não | N/A | 30 min |
| Contenção | Bloquear indicador quando autorizado | Redes | Firewall | Aprovação e IoC | Bloqueio confirmado | Sim | Remover regra criada | 15 min |

## 7. Evidências, IoCs e ativos

### Evidências

- **JSON original** — Fonte: Wazuh; formato: JSON; obrigatória: sim; preservação: Preservar original.
- **Log bruto / full_log** — Fonte: Fonte original; formato: Texto; obrigatória: sim; preservação: Preservar original.
- **Linha do tempo** — Fonte: DFIR-IRIS; formato: Timeline; obrigatória: sim; preservação: Preservar original.

### IoCs

- IP: `203.0.113.10` — fonte: Demonstração; confiança: Média.

### Ativos

- **srv-demo-01** (192.0.2.20) — tipo: Servidor; criticidade: Alta; ambiente: Demonstração.

## 8. Encerramento e métricas

### Critérios de encerramento

- Escopo e impacto avaliados
- Evidências preservadas
- Ações e responsáveis documentados

### Métricas

- MTTA
- MTTC
- MTTR
- Taxa de falso positivo

## 9. Validação

- Pontuação: **80/100**
- Maturidade: **Padronizado**
- Erros: 1
- Avisos: 2

### Pendências

- **WARNING — META_REVIEW:** Defina a próxima data de revisão.
- **ERROR — ROLLBACK:** Ação Executar contenção aprovada precisa de rollback.
- **WARNING — APPROVAL:** Contenção sem aprovação explícita: Executar contenção aprovada

## Histórico de versões

- Versão atual ainda não publicada.
