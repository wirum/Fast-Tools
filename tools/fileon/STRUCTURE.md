# Estrutura do FileOn

```text
fileon/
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
    |-- test.csv
    `-- test.json
```

## Arquivos principais

- `index.html`: pagina inicial do FileOn.
- `css/style.css`: estilos principais da interface.
- `js/script.js`: inicializacao e orquestracao da aplicacao.
- `js/ui-manager.js`: gerenciamento da interface e dos elementos visuais.
- `js/converters/`: modulos responsaveis pelos diferentes tipos de conversao.
- `js/utils/`: validacao, filas, memoria, erros e recursos auxiliares.
- `pages/`: paginas e categorias das ferramentas de conversao.
- `test stuff/`: arquivos utilizados em testes locais de conversao.
