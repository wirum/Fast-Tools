# Estrutura do Fast Tools

Este documento descreve a organização atual dos arquivos e diretórios do projeto Fast Tools.

## Visao geral

```text
Fast Tools/
|-- .gitignore
|-- LICENSE.md
|-- README.md
|-- ROADMAP.md
|-- STRUCTURE.md
|-- index.html
|-- assets/
|   |-- Chrono/
|   |-- FileOn/
|   |-- Graph/
|   |-- Odd/
|   |-- cards/
|   `-- images/
|-- css/
|   `-- style.css
|-- js/
|   `-- script.js
`-- tools/
    |-- calcify/
    |-- chrono/
    |-- fileon/
    |-- graph/
    `-- odd/
```

## Arquivos da raiz

- `index.html`: pagina principal e hub de acesso às ferramentas.
- `css/style.css`: estilos compartilhados da pagina inicial.
- `js/script.js`: scripts da pagina inicial; atualmente nao possui conteudo.
- `README.md`: apresentacao geral, ferramentas, tecnologias e instrucoes de uso.
- `ROADMAP.md`: etapas planejadas e concluídas do projeto.
- `LICENSE.md`: licenca MIT do projeto.
- `.gitignore`: regras de arquivos e diretorios ignorados pelo Git.

## Recursos compartilhados

```text
assets/
|-- cards/
|-- Chrono/
|   |-- Current1.png
|   |-- Current2.png
|   |-- Current3.png
|   |-- Current4.png
|   |-- V1-1.png
|   |-- V1-2.png
|   |-- halloweensticker.png
|   |-- pumpkin.png
|   |-- spiderweb.svg
|   `-- audio/
|       |-- bell.wav
|       `-- ghost.mp3
|-- FileOn/
|   |-- Current.png
|   |-- favicon.ico
|   `-- fonts/
|       `-- NotoSans-Regular.ttf
|-- Graph/
|   |-- Current1.png
|   |-- Current2.png
|   |-- Current3.png
|   |-- OSOD.png
|   `-- RSOD.png
|-- Odd/
|   `-- Current.png
`-- images/
    |-- Brasil.svg
    |-- Current.png
    `-- hat.png
```

Os arquivos em `assets/` fornecem imagens, iconografia, fontes e sons usados pelo hub e pelas ferramentas integradas.

## Ferramentas

### Chrono

```text
tools/chrono/
|-- README.md
|-- index.html
|-- css/
|   `-- style.css
`-- js/
    `-- script.js
```

- `index.html`: interface do Chrono.
- `css/style.css`: aparencia visual da ferramenta.
- `js/script.js`: cronometro, temporizador, Pomodoro e relogio local.
- `README.md`: descricao e documentacao da ferramenta.

### Calcify

```text
tools/calcify/
|-- README.md
|-- KNOWNBUGS.md
|-- LICENSE
|-- index.html
|-- assets/
|   |-- favicon/
|   |   |-- android-chrome-192x192.png
|   |   |-- android-chrome-512x512.png
|   |   |-- apple-touch-icon.png
|   |   |-- favicon-16x16.png
|   |   |-- favicon-32x32.png
|   |   |-- favicon.ico
|   |   `-- site.webmanifest
|   `-- images/
|       |-- Current.png
|       |-- FirstVersion.png
|       |-- MobileExperienceV1.png
|       |-- MobileExperienceV2.png
|       |-- MobileExperienceV3.png
|       |-- V1.png
|       `-- V2.png
|-- css/
|   `-- style.css
|-- js/
|   `-- script.js
`-- tests/
    |-- index.html
    |-- test-adapter.js
    |-- test-cases.js
    `-- test-engine.js
```

- `index.html`: interface da calculadora.
- `css/style.css`: estilos da interface.
- `js/script.js`: avaliacao de expressões, historico e recursos matematicos.
- `tests/`: runner e casos de teste do mecanismo de calculo.
- `KNOWNBUGS.md`: lista de problemas conhecidos.
- `assets/`: favicons e imagens de versoes da interface.

### Odd ou Even

```text
tools/odd/
`-- index.html
```

- `index.html`: pagina independente para verificar se um numero inteiro é par ou impar.

### Graph

```text
tools/graph/
|-- README.md
|-- index.html
|-- test-data.json
|-- css/
|   `-- style.css
`-- js/
    `-- script.js
```

- `index.html`: interface para criacao de graficos.
- `css/style.css`: estilos e layout da ferramenta.
- `js/script.js`: gerenciamento dos dados, configuracoes e exportacoes.
- `test-data.json`: dados de exemplo para testes e demonstracoes.
- `README.md`: descricao e documentacao da ferramenta.

### FileOn

```text
tools/fileon/
|-- README.md
|-- STRUCTURE.md
|-- index.html
|-- to-do.md
|-- css/
|   `-- style.css
|-- js/
|   |-- script.js
|   |-- ui-manager.js
|   |-- converters/
|   |   |-- archive-converter.js
|   |   |-- data-converter.js
|   |   |-- document-converter.js
|   |   |-- image-converter.js
|   |   `-- text-converter.js
|   `-- utils/
|       |-- conversion-report.js
|       |-- device-memory.js
|       |-- errors.js
|       |-- queue-manager.js
|       |-- text-decoder.js
|       |-- validation.js
|       `-- reports/
|           `-- conversion-report.html
|-- pages/
|   |-- compresseds.html
|   |-- data.html
|   |-- documents.html
|   |-- images.html
|   |-- texts.html
|   `-- tools/
|       |-- compress-tool/
|       |   `-- compress-tool.html
|       `-- zip-tool/
|           `-- zip-tool.html
`-- test stuff/
    |-- file-interpreter.css
    |-- file-interpreter.html
    |-- file-interpreter.js
    |-- test.csv
    |-- test.json
    |-- test.zip
    `-- test/
        |-- file1.txt
        |-- outrapasta/
        |   |-- file3.txt
        |   `-- pastinha/
        |       `-- file5.txt
        `-- pasta/
            |-- file2.txt
            `-- file3.txt
```

- `index.html`: pagina inicial do FileOn.
- `css/style.css`: estilos principais da interface.
- `js/script.js`: inicializacao e orquestracao da aplicacao.
- `js/ui-manager.js`: gerenciamento da interface e dos elementos visuais.
- `js/converters/`: modulos de conversao por categoria.
- `js/utils/`: validacao, filas, memoria, erros, decodificacao e relatorios.
- `pages/`: categorias e paginas das ferramentas de conversao.
- `test stuff/`: arquivos HTML, CSS e JavaScript usados em testes locais.
- `README.md`: descricao e instrucoes da ferramenta.
- `STRUCTURE.md`: estrutura especifica do FileOn.
- `to-do.md`: pendencias e melhorias planejadas.

## Tecnologias

O projeto utiliza principalmente HTML, CSS e JavaScript no navegador. Bibliotecas integradas podem incluir Bootstrap, Lucide, ApexCharts, pdf-lib, PDF.js, Mammoth e DOCX, dependendo da ferramenta.

## Observacoes

- Cada ferramenta possui uma estrutura independente dentro de `tools/`.
- A pagina raiz funciona como hub e direciona o usuario para cada ferramenta.
- Recursos compartilhados ficam em `assets/`.
- Arquivos de documentacao específicos ficam junto das respectivas ferramentas.
