# Quality Intelligence 1.1.0

Portfólio de Matheus Alvim sobre gestão da qualidade industrial, análise de processos e melhoria contínua. O aplicativo funciona em português e processa os dados no navegador.

[Guia da V1.1](VERSAO-1.1.md) · [Análise da IA local](IA-LOCAL.md) · [Captura no celular](docs/390.png) · [Captura no desktop](docs/1440.png)

A aplicação começa no modo Executivo. Use **Entenda os dados** para conhecer a origem. Escolha **Gerar resumo inteligente** para interpretar o recorte atual por regras locais. Em **Especialista**, consulte critérios e registros detalhados. O modelo generativo foi excluído da distribuição para preservar as restrições de segurança.

![Painel em 1440 por 900](docs/1440.png)

## Começar

Na [área de versões](https://github.com/Matheus-Alvim/Quality/releases), baixe o arquivo Quality-Intelligence.html da versão 1.1.0 e abra em um navegador atualizado. Na execução por arquivo, a persistência depende das políticas do navegador. Para uso regular, prefira uma origem HTTP local ou HTTPS dedicada.

1. Abra **Guia rápido**. Em **Visão geral**, selecione um experimento e clique em um indicador para entender a conta. O conjunto inicial simula quatro experimentos independentes. Não contém registros da NASA.
2. Em **Análise de processos**, experimente um limite pessoal e confira as linhas acima dele. Remova o limite para encerrar a comparação. Filtros são compartilhados pelos dois painéis.
3. Em **Melhoria contínua**, registre o problema, vincule um experimento ou uma rodada se desejar, investigue os porquês e descreva a ação. Só a descrição é obrigatória. O vínculo é um texto histórico, preservado mesmo se a base mudar. Use Ver exemplo fictício para consultar uma simulação separada.
4. Na **Central de dados**, escolha sessão temporária antes de importar se não quiser gravar. Escolha o CSV, associe colunas, valide, revise a prévia e confirme. Substituir a base ou restaurar a demonstração mantém as ocorrências. O backup JSON recupera a base e as ocorrências. A opção de apagar elimina ambas, inclusive o estado persistente durante sessão temporária. Arquivos baixados ficam sob sua guarda.

**Privacidade** • Não use dados confidenciais na demonstração pública. Obtenha autorização e revisão da organização antes de usar dados reais. Dados no navegador e backups não são criptografados pela aplicação. Outras páginas na mesma origem, extensões e pessoas com acesso ao perfil podem acessar dados. Não use várias abas para editar ao mesmo tempo. A última gravação prevalece. Limpeza do navegador pode apagar tudo. A sessão temporária não grava alterações intencionalmente e termina ao recarregar. Ela não controla arquivos exportados, caches do sistema ou recuperação de sessão pelo navegador.

## Instalação e manutenção

Use Node 24 com npm, Python 3.12 e os navegadores Playwright. Na raiz do projeto, em Linux compatível com Playwright, execute

```sh
npm ci
npx playwright install --with-deps chromium firefox webkit
npm run release
python3 -m http.server 4173 --bind 127.0.0.1 --directory release
```

Abra http://127.0.0.1:4173/ e encerre com Ctrl+C. A instalação de bibliotecas de sistema pode exigir privilégios administrativos. Em intranet, sirva apenas o conteúdo de release/ em origem HTTPS dedicada, com arquivos JS em MIME JavaScript. A versão portátil é gerada em portable/. Use somente artefatos de uma execução aprovada. Não coloque dados de usuários no repositório.

- [Modelo, importação e fórmulas](MODELO.md)
- [Dados de pesquisa, direitos e conversor](DATA_SOURCES.md)
- [Arquitetura, testes, publicação e backlog](ENGENHARIA.md)
- [Protocolo de qualidade](AGENTS.md) · [Execuções do CI](https://github.com/Matheus-Alvim/Quality/actions/workflows/quality.yml)
- [Condições do código](LICENSE.md)

Projeto independente de portfólio profissional. Utiliza como estudo de caso dados de pesquisa disponibilizados pelo NASA Prognostics Data Repository. Não possui vínculo, aprovação ou endosso da NASA ou da UC Berkeley.
