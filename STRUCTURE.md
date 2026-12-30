# Estrutura do Fast Tools

Este documento descreve a organização atual dos arquivos e diretórios do projeto Fast Tools.

## Visão geral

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
|   |-- Hours/
|   |-- Numbers/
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
    |-- hours/
    |-- numbers/
    `-- text-writer/
```

## Arquivos da raiz

- `index.html`: página principal e hub de acesso às ferramentas.
- `css/style.css`: estilos compartilhados da página inicial.
- `js/script.js`: scripts da página inicial.
- `README.md`: apresentação geral, ferramentas, tecnologias e instruções de uso.
- `ROADMAP.md`: etapas planejadas e concluídas do projeto.
- `LICENSE.md`: licença MIT do projeto.
- `.gitignore`: regras de arquivos e diretórios ignorados pelo Git.

## Recursos compartilhados

```text
assets/
|-- Chrono/
|   |-- Current1.png
|   |-- Current2.png
|   |-- Current3.png
|   |-- Current4.png
|   |-- V1-1.png
|   |-- V1-2.png
|   |-- favicon.ico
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
|   |-- RSOD.png
|   `-- favicon.ico
|-- Hours/
|   `-- Current.png
|-- Numbers/
|   `-- Current.png
`-- images/
    |-- Brasil.svg
    |-- Current.png
    |-- favicon.ico
    `-- hat.png
```

Os arquivos em `assets/` fornecem imagens, ícones, fontes e sons usados pelo hub e pelas ferramentas integradas.

## Ferramentas

### Chrono

```text
tools/chrono/
|-- README.md
|-- index.html
|-- css/
|   `-- style.css
`-- js/
    |-- alarm.js
    |-- clock.js
    |-- pomodoro.js
    |-- script.js
    |-- seasonal.js
    |-- stopwatch.js
    |-- timer.js
    `-- utils/
        |-- audio-utils.js
        |-- time-utils.js
        `-- ui-utils.js
```

- `index.html`: interface do Chrono.
- `css/style.css`: aparência visual da ferramenta.
- `js/`: módulos de alarme, relógio, Pomodoro, efeitos sazonais, cronômetro, temporizador e utilitários.
- `README.md`: descrição e documentação da ferramenta.

### Calcify

```text
tools/calcify/
|-- KNOWNBUGS.md
|-- README.md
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
- `js/script.js`: avaliação de expressões, histórico e recursos matemáticos.
- `tests/`: runner e casos de teste do mecanismo de cálculo.
- `KNOWNBUGS.md`: lista de problemas conhecidos.
- `assets/`: favicons e imagens de versões da interface.

### Numbers

```text
tools/numbers/
|-- README.md
|-- index.html
|-- css/
|   `-- style.css
|-- festive/
|   `-- jolly.css
|-- js/
|   `-- script.js
`-- tests/
    |-- test-cases.js
    `-- test-engine.js
```

- `index.html`: interface para verificar paridade e converter sistemas numéricos.
- `css/` e `festive/`: estilos da interface e tema sazonal.
- `js/script.js`: lógica de paridade e conversão numérica.
- `tests/`: casos e mecanismo de teste.
- `README.md`: documentação da ferramenta.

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

- `index.html`: interface para criação de gráficos.
- `css/style.css`: estilos e layout da ferramenta.
- `js/script.js`: gerenciamento dos dados, configurações e exportações.
- `test-data.json`: dados de exemplo para testes e demonstrações.
- `README.md`: descrição e documentação da ferramenta.

### Hours

```text
tools/hours/
|-- README.md
|-- index.html
|-- style.css
`-- tests/
    |-- test-cases.js
    `-- test-engine.js
```

- `index.html`: interface da ferramenta Hours.
- `style.css`: estilos da interface.
- `tests/`: casos e mecanismo de teste da ferramenta.
- `README.md`: descrição e documentação da ferramenta.

### Text Writer

```text
tools/text-writer/
|-- index.html
|-- style.css
`-- js/
    `-- script.js
```

- `index.html`: interface do Text Writer.
- `style.css`: estilos da ferramenta.
- `js/script.js`: lógica interativa da ferramenta.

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

- `index.html`: página inicial do FileOn.
- `css/style.css`: estilos principais da interface.
- `js/script.js`: inicialização e orquestração da aplicação.
- `js/ui-manager.js`: gerenciamento da interface e dos elementos visuais.
- `js/converters/`: módulos de conversão por categoria.
- `js/utils/`: validação, filas, memória, erros, decodificação e relatórios.
- `pages/`: categorias e páginas das ferramentas de conversão.
- `test stuff/`: arquivos HTML, CSS, JavaScript e dados usados em testes locais.
- `README.md`: descrição e instruções da ferramenta.
- `STRUCTURE.md`: estrutura específica do FileOn.
- `to-do.md`: pendências e melhorias planejadas.

## Tecnologias

O projeto utiliza principalmente HTML, CSS e JavaScript no navegador. Bibliotecas integradas podem incluir Bootstrap, Lucide, ApexCharts, pdf-lib, PDF.js, Mammoth e DOCX, dependendo da ferramenta.

## Observações

- Cada ferramenta possui uma estrutura independente dentro de `tools/`.
- A página raiz funciona como hub e direciona o usuário para cada ferramenta.
- Recursos compartilhados ficam em `assets/`.
- Arquivos de documentação específicos ficam junto das respectivas ferramentas.
- Os arquivos em `tests/` e `test stuff/` são recursos de teste e demonstração.
