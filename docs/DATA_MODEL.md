# Modelo de dados

O JSON raiz usa `schemaVersion: 2`.

## Entidades principais

- `preferences`: tema, modo e zoom.
- `meta`: identificação e governança.
- `sections`: listas e seções personalizadas.
- `roles`: responsabilidades e autoridade.
- `severityMatrix`: critérios de prioridade.
- `nodes`: blocos do workflow.
- `edges`: conexões direcionadas.
- `matrixColumns` e `matrixRows`: planilha.
- `timeline`: sequência temporal.
- `evidence`: requisitos de preservação.
- `iocs`: observáveis/indicadores.
- `assets`: ativos impactados.
- `runbooks`: instruções técnicas relacionadas.
- `versions`: snapshots locais.
- `audit`: ações relevantes.
- `tabletop`: estado e notas da simulação.

## Exemplo de conexão

```json
{
  "id": "edge-uuid",
  "source": "node-origem",
  "sourceHandle": "output-sim",
  "target": "node-destino",
  "targetHandle": "input",
  "label": "Sim",
  "condition": "alert.validated === true",
  "type": "smooth",
  "animated": false
}
```
