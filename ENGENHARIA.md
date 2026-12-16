# Operação e arquitetura

## Decisões

Site estático com módulos ES e TypeScript estrito. O navegador já oferece formulários, diálogos, SVG, File API e IndexedDB, evitando framework, CDN, serviços e dependências de produção. O build usa TypeScript e esbuild para gerar, respectivamente, os módulos e a variante portátil com hash de script na política de segurança. O Node executa os testes do núcleo. Python serve arquivos apenas no desenvolvimento e testa a normalização. SciPy só é necessário para converter a pesquisa.

| Arquivo em src | Responsabilidade |
|---|---|
| app.ts e ui.ts | Navegação, eventos, mensagens, escape de texto e diálogos |
| report.ts | Painéis, filtros, SVG, histograma e tabela |
| charts.ts e insights.ts | Compatibilidade de visualizações, origem e interpretação determinística |
| math.ts | Classificação de linhas e cálculos puros |
| issues.ts | Formulário, referências e listagem de ocorrências |
| store.ts | Transação única do estado em IndexedDB, banco quality-intelligence, versão 1 |
| center.ts e csv.ts | Arquivos, validação de esquema, mapeamento e confirmação |
| demo.ts | Gerador determinístico de leituras sintéticas |

O armazenamento local mantém a base e as ocorrências em uma chave. A sessão temporária troca o estado em memória e não grava alterações. O aplicativo não implementa rastreamento. A política connect-src 'none' bloqueia conexões por APIs de rede. A proteção não abrange o hospedeiro, extensões ou scripts de outras páginas da mesma origem. No Pages do mesmo proprietário, caminhos diferentes podem compartilhar uma origem. Publique somente dados sintéticos e prefira domínio isolado para uso interno.

## Testes e critérios

Execute npm test após a instalação do README. Para testar um caso isolado, execute npm run build antes de um dos comandos abaixo.

```sh
python3 -m unittest discover tools
node --test --test-isolation=none tests/*.mjs
npx playwright test -g 'análise|investigação|central|temporária'
npx playwright test -g 'abertura|acessibilidade|portátil|rótulo'
```

- Fundação exige compilação sem erros e verifica versão, carregamento, lista permitida do pacote e padrões de segredos conhecidos. A inspeção por padrões não garante detecção de todo segredo possível.
- Conversor exige a preservação de zero e de ausência. Com o ZIP indicado, confira 167 linhas, 146 válidas, 16 grupos e média 0,3376 mm. Os dados oficiais ficam fora da suíte pública.
- Cálculos usam expectativas independentes. Para o exemplo do MODELO.md, n = 4, média e mediana 0,25, mínimo 0,1, máximo 0,4 e duas leituras acima de 0,25 (50%). Incluem filtros, série constante, unidade incompatível, repetição, zero, valores ausentes e precisão.
- Playwright testa navegação e largura da página a 1440×900, 768×1024, 390×844 e 360×800 em Chromium, Firefox e WebKit. Tabelas têm rolagem interna. São janelas emuladas, sem hardware físico. Os demais fluxos usam o tamanho padrão do Playwright ou largura definida pelo caso. Falhas de console e de página interrompem o teste.
- O fluxo de ocorrência exige edição, confirmação, cancelamento, recarga e exclusão. A Central testa mapeamento de outra base, erros de estrutura, exclusões dos cálculos, backup, recuperação, persistência e sessão isolada. Monitora requisições e WebSockets durante importação, cálculo e download. O HTML portátil precisa abrir o arquivo correto sem buscar dependências. Firefox pode omitir o evento de abertura local.
- O guia responde ao teclado e axe-core verifica os quatro módulos e Sobre. Isso não substitui avaliação humana com tecnologias assistivas.

## Publicação

O workflow Quality First é acionado em pushes, pull requests ou manualmente. O job checks instala pelo lockfile, roda npm run release e só então envia o pacote Pages. No início da compilação, dist e release são recriados do zero. O encadeamento com && impede a execução de stage.mjs em caso de falha. O job publish depende de checks e só é elegível na main fora de pull requests. Só ele recebe pages:write e id-token:write. O CI detecta falhas, não faz autocorreção.

Para reproduzir o bloqueio em cópia descartável, mude a versão em src/version.ts para erro e rode npm run release. Verifique saída diferente de zero, falha da expectativa 1.1.0 e ausência de release/. Restaure a versão e repita. Esse ensaio local foi feito antes dos módulos de negócio.

O responsável com permissão de administração do Pages deve selecionar GitHub Actions como fonte em Settings → Pages quando ainda não estiver ativo. Execute Quality First na main e consulte a URL devolvida pelo deploy. Verifique resposta HTTP, versão em Sobre, abertura dos quatro módulos, contagens da demonstração e ausência de arquivos privados. Não deduza a URL de um deploy sem confirmação. Para atualizar versões portáteis, distribua o HTML apenas depois de aprovar a suíte do commit e confira o SHA-256 do download.

[Primeira execução da fundação](https://github.com/Matheus-Alvim/Quality/actions/runs/49828546851) · [Histórico](https://github.com/Matheus-Alvim/Quality/actions)

## Limites e backlog

Uma pessoa por perfil de navegador, sem sincronização, trilha de auditoria ou recuperação remota. Uma ação por ocorrência. Filtros não persistem. Não há garantias de retenção de IndexedDB ou confidencialidade em computadores compartilhados. Antes de atualizar dependências, revise o diff do lockfile, execute npm audit e repita a suíte. Mantenha a versão do esquema e prepare migrações e testes de restauração antes de mudá-la.

Backlog para avaliação futura, sem compromisso de entrega · testes com dispositivos físicos e leitores de tela, paginação para lotes maiores, controle de concorrência entre abas e revisão da autorização de redistribuição dos dados.

### Evidência de bloqueio no GitHub Actions

Na [execução 49831785784](https://github.com/Matheus-Alvim/Quality/actions/runs/49831785784), WebKit atingiu o prazo de interação na primeira navegação em 1440×900. O envio do artefato e o job de publicação foram ignorados por dependência. Para evitar disputar recursos durante a abertura simultânea de três motores, o CI executa os casos em série. Cada tamanho de janela é definido antes de carregar a página e conferido no teste. O limite por ação continua em 4,5 segundos e não há tentativas automáticas extras.

A distribuição portátil da V1.1 usa uma tag explícita v1.1.0. O job portable só executa em push dessa tag após checks. Apenas esse job recebe contents:write para anexar ao GitHub Releases o HTML já testado no mesmo workflow. Ele não executa código do repositório. Para outra versão, atualize a tag permitida, o comando de publicação, versão, testes e documentação juntos.
