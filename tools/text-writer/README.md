# Text Writer

A lightweight, browser-based text editor built as part of the Fast Tools project.

Text Writer provides a simple writing enviroment with basci text statistics and TXT export. It also integrates with FileOn, allowing users to send their text directly to the document converter for further processing into PDF's or DOCX's.

## Features

- **Text Editor:** Write and edit plain text directly in the browser
- **Live Statistics:** Displays character, paragraph, and line counts while typing
- **TXT Export:** Download your current text as a txt file
- **Tab identation:** Insert spaces using the tab key inside the editor
- **FileOn integration:** Transfer your current text directly to FileOn for conversion into PDF or DOCX

## FileOn Integration

Text Writer communicates with FileOn through the browser's localstorage.

When the user clicks the FileOn link:

1. Text Writer retrieves the current content inside the editor
2. The content is temporarily stored in localStorage under the key `fileon:incoming-text`
3. FileOn opens the Document Converter in a new tab
4. FileOn retrieves the stored content and creates a `document.txt` file object
5. The generated file is passed to FileOn's regular file-processing pipeline
6. The temporary localStorage entry is removed

This allows both tools to communicate without requiring a backend, external API, or server-side file upload All content transfer, and processing happen in your browser, Locally, no data is sent

## Technologies

- HTML5
- CSS3
- JavaScript
- Browser Blob and File APIs
- localStorage

## Project Structure

```text
text-writer/
|-- index.html
|-- style.css
`-- js/
    `-- script.js
```

## Usage

1. Open Text Writer through the Fast Tools website
2. Write in the editor
3. Use the live statistics to keep track of your text.
4. Click **Export TXT** to download your document.
5. To convert your text into PDF or DOCX, click **Check out FileOn!**. Your text will be transferred automatically to the Document Converter.

## Part of Fast Tools

Text Writer is one of the independent tools included in [Fast Tools](../../README.md), a collection of browser-based utilities

## License

MIT License.