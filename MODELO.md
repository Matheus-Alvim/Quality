# Medições, importação e fórmulas

O CSV precisa de cabeçalhos distintos e pelo menos uma linha de dados. A ordem é livre. Associe nomes alternativos na tela. Use UTF-8, vírgula ou ponto e vírgula, campos entre aspas duplas se contiverem delimitador e aspas internas duplicadas. Use separador decimal ponto ou vírgula, sem milhar, sinal ou expoente. Não use quebras de linha no cabeçalho. Linhas em branco são ignoradas e espaços externos removidos. Limites de 2 MB, 5.000 linhas, 64 colunas e 256 caracteres por campo.

| Coluna | Obrigatória | Significado |
|---|---|---|
| experimento | sim | Identificador textual do grupo, sensível a maiúsculas |
| rodada | sim | Ordem inteira positiva, dentro da faixa de inteiros seguros do JavaScript |
| desgaste | sim | VB em mm, decimal não negativo. Vazio representa ausência |
| unidade | sim | Texto mm. Não há conversão automática |
| material | não | Nome ou código livre |
| profundidade | não | Profundidade de corte em mm, decimal não negativo |
| avanco | não | Avanço em mm por volta, decimal não negativo |

Exemplo sintético de outra fonte, com colunas a mapear manualmente

```csv
lote;ordem;leitura;escala
L1;1;0,1;mm
L1;2;0,2;mm
L2;1;0,3;mm
L2;2;0,4;mm
```

Não há integração direta com ERP. Colunas sem mapeamento são descartadas. Cada linha recebe uma classificação, nesta ordem de prioridade

1. Chave inválida (identificador vazio ou rodada inválida).
2. Duplicada quando a chave já apareceu, mesmo se a primeira leitura for inválida ou ausente. 01 e 1 são a mesma rodada.
3. Unidade incompatível, inclusive vazia.
4. Condição numérica inválida quando preenchida.
5. Desgaste ausente, inválido ou válido. Zero é válido.

As linhas descartadas dos cálculos permanecem consultáveis. Erros de estrutura impedem a importação. A exportação contém os sete campos normalizados, independentemente dos filtros. Para reduzir risco de fórmulas em planilhas, células iniciadas em =, +, - ou @ recebem apóstrofo. Para restauração fiel use o JSON de esquema 1, com base, nome, sinalizador de demonstração e lista de ocorrências (máximo de 30 MB para leitura). Uma demonstração é regenerada ao restaurar. Filtros e limites são transitórios.

## Cálculos

Os filtros são cumulativos e comparam o texto normalizado. Use uma representação consistente das condições. Para N linhas filtradas e n medições válidas, descartes = N − n, validade = 100 × n / N. Experimentos são identificadores distintos nas n linhas válidas. Cada medição tem peso igual.

- Média em mm = soma de VB / n. Mediana em mm = valor central em ordem crescente ou média dos dois centrais. Mínimo e máximo são os extremos em mm.
- Para limite pessoal L em mm, a quantidade é a contagem de VB > L e o percentual é 100 × quantidade / n. Igualdade não conta. Sem L ou sem leituras não há avaliação.
- Histograma com cinco intervalos de largura (máximo − mínimo) / 5. Inclui o início e exclui o fim, salvo o máximo no último intervalo. Valores constantes formam uma classe.
- Séries ordenadas por rodada, sem unir pontos não consecutivos. O gráfico mostra até seis grupos por vez. Filtre para explorar os demais. A tabela e as contas usam o filtro inteiro. Uma única leitura não mostra tendência.
- Sem denominador exibimos um traço ou aviso. Usamos ponto flutuante e arredondamento de apresentação, normalmente até quatro casas. O limite usa o valor antes da formatação. Use escalas industriais usuais, evitando extremos de precisão numérica.

Amostragem irregular, condições diferentes e tamanhos de grupo distintos limitam comparações. Não há metas oficiais, estimativa de defeitos, inferência causal ou previsão de falha.
