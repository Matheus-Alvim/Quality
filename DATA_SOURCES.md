# Milling Wear
Projeto independente de portfólio profissional. Utiliza como estudo de caso dados de pesquisa disponibilizados pelo NASA Prognostics Data Repository. Não possui vínculo, aprovação ou endosso da NASA ou da UC Berkeley.

A. Agogino e K. Goebel (2007). BEST Lab, UC Berkeley. Milling Data Set. NASA Prognostics Data Repository, NASA Ames Research Center, Moffett Field, CA.

[Catálogo](https://data.nasa.gov/dataset/milling-wear) • [metadados consultados](https://data.nasa.gov/api/3/action/package_show?id=milling-wear) • [PCoE](https://www.nasa.gov/intelligent-systems-division/discovery-and-systems-health/pcoe/pcoe-data-set-repository/).
O [espelho indicado](https://phm-datasets.s3.amazonaws.com/NASA/3.+Milling.zip) retornou 403. A API indicou o [ZIP oficial](https://data.nasa.gov/docs/legacy/mill.zip). A classificação other-license-specified, isopen=false e a referência a [obras governamentais](https://www.usa.gov/government-works) não esclarecem os direitos de terceiros. Obtenha autorização adequada para seu uso. Não distribuímos os arquivos ou linhas convertidas.

## Conversão local
Em ambiente Python 3.12 isolado, salve o ZIP oficial fora do projeto e execute na raiz

```sh
python3 -m pip install scipy==1.17.0
python3 tools/milling.py ../mill.zip ../mill.csv
```

O conversor confere o SHA-256 registrado no script e não sobrescreve a saída. Importe o CSV na Central. Segundo Readme.pdf (tabelas 1–2, condições de corte e figura 6), mill.mat traz uma estrutura mill 1×167. Mantemos a ordem, case (experimento), run (rodada), VB (desgaste de flanco em mm após corte), DOC (profundidade em mm), feed (avanço em mm/volta), material (1 ferro fundido, 2 aço). Acrescentamos a unidade documentada. VB NaN vira célula vazia. Zeros são preservados. Excluímos time (duração reiniciada por caso, eixo temporal com unidade ambígua na figura), smcAC/DC (corrente), vib_table/spindle (vibração) e AE_table/spindle (emissão acústica), sinais sem uso no cálculo.

16 casos, 167 chaves distintas, condições constantes por caso, 146 VB finitos e 21 ausentes. Média observada ≈ 0,337603 mm. Rodadas 4 e 13 do caso 3 e 7 do caso 14 não constam. Caso 6 tem uma só linha. Medições irregulares impedem inferir desgaste contínuo. Não interpolamos nem criamos linhas. Estatísticas e contagens são derivadas. A demonstração é gerada por fórmulas independentes em src/demo.ts. Importações têm origem declarada pelo usuário, sem autenticação de procedência.
