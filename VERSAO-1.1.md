# Quality Intelligence 1.1.0

## Leitura executiva

Comece em Visão geral. O exemplo inicial simula fresamento. Abra Entenda os dados para conhecer a variável VB e a origem ativa. O nome de um arquivo não prova sua origem. O navegador compara SHA-256 sobre JSON.stringify das sete colunas mapeadas em ordem, em UTF-8, com a impressão digital obtida localmente pelo conversor descrito em DATA_SOURCES.md. Sem correspondência exata ou sem Web Crypto, a origem fica como base importada. Não há redistribuição das linhas da pesquisa.

No celular, acesse os módulos pela barra inferior. Abra Filtros para escolher experimento ou condições. Em Análise, defina um limite próprio. A alternância para Especialista revela fórmulas e linhas de origem sem alterar parâmetros ou a base. Consulte MODELO.md para as fórmulas.

## Gráficos

- Linhas ordenam rodadas e não interpolam lacunas. A consulta textual informa as leituras. O gráfico principal destaca até seis grupos.
- Barras comparam médias de dois ou mais experimentos. Tamanhos amostrais podem diferir.
- Rosca separa válidos, ausentes e demais exclusões. Histograma mostra a distribuição das leituras válidas.
- Pareto ordena de 2 a 40 materiais por frequência de leituras válidas com material informado. A curva soma frequências e divide pelo total classificado. Esse é um perfil da amostragem, sem inferência de defeitos.
- Dispersão relaciona profundidade e VB, em mm. Exige ao menos duas profundidades distintas e exclui pares incompletos. Pontos sobrepostos são detalhados no texto.

## Auditoria inicial

Referência preservada em v1.0.0 (66e09de). A suíte de partida passou com 1 teste Python, 13 no Node e 36 no Playwright. A publicação anterior no Pages falhou por falta de ativação. A branch padrão encontrada foi fundacao. O workflow publica o site pela main após aprovação.

## Investigação guiada

Abra Melhoria contínua e consulte o exemplo fictício para ver uma simulação separada. Nada é gravado ao abrir o exemplo. Em Nova ocorrência, descreva o problema e, se útil, selecione uma referência. Continue para registrar os porquês que puder sustentar, diferencie hipóteses de evidências e preencha o plano. Deixe campos em branco se faltarem informações. Volte para ajustar ou revise e salve. Use Editar para atualizar o status. Fechar sem salvar descarta o rascunho. O esquema 1, os sete campos do plano, as cinco respostas e os vínculos da V1.0 foram mantidos. Não há migração de IndexedDB.

## Quality Insights Core

O botão Gerar resumo inteligente usa regras locais. A página e a cópia identificam a origem computacional. Alterar filtros, aplicar ou remover limite, substituir a base ou navegar invalida o resumo. Alternar apresentação o conserva. Se a cópia automática estiver indisponível, selecione o texto exibido.

Os números vêm de stats e das classificações do motor da V1.0. O denominador de ausências é o total filtrado. O de ultrapassagens é o número de leituras válidas. Os extremos das médias por grupo só aparecem quando distintos na precisão exibida. Como exemplo de sequência, o motor percorre grupos por média crescente e destaca o primeiro com três últimas leituras válidas em rodadas consecutivas, condições registradas iguais e valores estritamente crescentes ou decrescentes. Esse sinal descritivo não é previsão ou teste de significância. A concentração de ocorrências considera maioria absoluta por status, com no mínimo duas ocorrências, no conjunto local de todas as bases. Para as sugestões têm prioridade ausência de dados, ultrapassagens, exclusões e, por fim, comparação das condições.

## Controles da distribuição

A aplicação estática inclui apenas HTML, CSS e módulos JS. O arquivo portátil é distribuído separadamente. Os testes conferem a lista de arquivos, a política de segurança nas duas variantes, o tráfego observado, erros de console, o limite de 20 MB na abertura local e a interrupção acima de 800.000.000 bytes no empacotamento. O tamanho contabiliza todos os arquivos antes e depois da cópia para release. Nenhum modelo, runtime de IA ou pacote opcional é distribuído. Veja [a prova de viabilidade](IA-LOCAL.md).

Em e2e/visual.spec.js o teste confere a geometria do painel, compara a captura Chromium a uma referência em 40 × 64 amostras (diferença média absoluta RGB inferior a 5 em escala de 255) e exige a mesma captura antes e depois de alternar os modos no mesmo navegador. As referências são [celular](docs/390.png) e [desktop](docs/1440.png). Apenas após revisar mudanças intencionais de layout, gere novas capturas com CAPTURE=1 npx playwright test visual --project chromium. Inspecione a diferença e execute a regressão sem CAPTURE.

A sonda de abertura local usa performance.now após o primeiro indicador visível e Resource Timing para a soma dos corpos e transferência estimada com cabeçalhos. Não é um benchmark de rede pública. Os testes cobrem janelas de navegador em Linux, sem aparelhos físicos ou teclado virtual real. A verificação de privacidade é limitada aos fluxos automatizados e ao código distribuído. Não garante proteção contra extensões ou outros usuários do dispositivo. Não há prompts generativos em produção.

