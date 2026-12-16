# Parecer de viabilidade da IA local

**Não aprovada para distribuição na versão 1.1.0.** A aplicação e o HTML portátil usam exclusivamente Quality Insights Core. Não há pesos, runtime, worker, prompt, chat ou carregamento de IA no produto.

## Escolha investigada

[Qwen2.5-0.5B-Instruct ONNX](https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct/tree/22942cb7d7ba4cc81bb4673549ca4d4614469b5e/onnx) é o candidato indicado pelo projeto. Consultei os metadados de arquivos, sem baixar pesos. Q4F16 tem 483.003.582 bytes e INT8 tem 512.096.557 bytes. Ambos cabem isoladamente no orçamento de pesos. O primeiro é menor, mas não há medição que justifique selecioná-lo para produção. O [modelo original](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct) declara Apache-2.0. Os metadados consultados da conversão não especificaram licença. A redistribuição não foi autorizada por essa análise.

Transformers.js 4.3.2 (Apache-2.0) declara dependência de onnxruntime-web 1.31.0-dev.20260914-8d85527a0. Testei diretamente a versão estável do motor ONNX Runtime Web 1.31.1 (MIT), não a compilação de desenvolvimento. A prova não inclui instalação dessas bibliotecas no site.

## Sonda reproduzível

Com npm ci e navegadores instalados, extraia em pasta externa ao projeto o pacote obtido por npm pack onnxruntime-web@1.31.1. Na raiz, execute

```sh
node tools/probe.mjs ../poc/package/dist
```

A sonda Playwright usa a política exata do HTML em uma página de teste isolada. Todas as rotas são interceptadas localmente. Usa a biblioteca real, uma única thread e seleção explícita do binário WASM por arquivo. O argumento vazio de modelo serve para pedir inicialização do backend, que falhou antes de ler pesos. A compilação independente de um módulo mínimo também falhou. O caminho WebGPU ainda precisa de WebAssembly para inicialização. navigator.gpu só apareceu no Chromium e sua presença não comprova aceleração disponível.

| Navegador Linux emulado | WASM | WebGPU |
|---|---:|---:|
| Chromium | 112 ms | 151 ms |
| Firefox | 135 ms | 239 ms |
| WebKit | 48 ms | 75 ms |

Uma observação por combinação, da seleção do binário até o erro CompileError por CSP. São tempos de falha, sem medição de preparação completa, memória, desempenho em inferência, responsividade, qualidade factual ou português. Os arquivos WASM inspecionados têm 14.848.852 bytes (CPU) e 29.520.971 bytes (JSEP). Os respectivos scripts de entrada têm 53.796 e 70.811 bytes. Esses valores não incluem dependências e não são tamanhos de pacotes utilizáveis.

A política permanece com connect-src 'none' e sem permissão para compilação dinâmica. Selecionar bytes locais elimina a necessidade de buscar esses bytes pela rede, mas não concede permissão de execução. Não houve tentativa de contornar essa proteção com worker ou iframe.

## Limite da prova

tools/adapter.mjs e tests/adapter.mjs exercitam somente o contrato isolado. O adaptador experimental recebe contagens permitidas e só aceita permutação completa de IDs únicos conhecidos, recuperando os fatos originais. Ausência de modelo, saída livre, duplicação, números alternativos ou cancelamento retornam null para preservar o Core. O cancelamento é cooperativo. As respostas e o cancelamento são simulados nos testes. Isso não valida geração real, liberação de memória em GPU ou eliminação de alucinações. Nenhum desses testes depende de dados do usuário.

Backlog condicionado à revisão de segurança e licenças • avaliar um runtime compatível com a política vigente, limitar tokens e tempo, confirmar cancelamento e liberação do worker e validar desempenho, idioma e factualidade em aparelhos físicos antes de habilitar qualquer modelo.
