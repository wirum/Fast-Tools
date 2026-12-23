# FileOn

**A simple file converter that runs in your browser.**

FileOn converts files on your device. Your files are not uploaded to a conversion server.

## Features

- **Images:** PNG, JPG, JPEG, WEBP, and SVG. ICO is also available as an output format. SVG support is experimental.
- **Documents:** PDF, DOCX, TXT, and ODT files. ODT is input only.
- **Text:** TXT, MD, and HTML.
- **Data:** JSON, XML, and CSV. To create a CSV, use a root array of records or an object with one array of records.
- **Archives:** Convert ZIP to TAR.GZ, or TAR.GZ to ZIP or TAR. You can also extract ZIP and TAR.GZ files.
- **File tools:** Create or extract ZIP files and compress images.
- **Batch conversions:** Convert several files and choose an output format for each group.
- **Reports:** Export conversion logs as TXT, CSV, or HTML.

Some conversions may have limits depending on the file and browser. Large files can use more memory. FileOn also loads libraries and fonts from CDNs, so an internet connection may be needed.

## How to Use

1. Choose a converter from the menu.
2. Select files or drag them into the upload area.
3. Choose an output format or configure the tool.
4. Start the conversion or tool action and download the result.

Use **Go back** to choose more files.

### Zip tool

1. Choose ZIP or UN-ZIP
2. Drop your compressed file
3. Click compress/extract
4. In case of extract, you can download each file individually or all at once (Caution with large files/large quantities)
5. In case of compress, your file should be downloaded right away

### Image compress

1. Add your file 
2. Select a compression percentage*¹
3. Click compress

*¹ **Important:**
If your image file is a PNG, it will be converted to WebP so the compression works, otherwise the file would just get bigger.

## Running

## Running on web

You can run it by the domain, which is prefferable.

[Open FileOn](https://wirum.github.io/Fast-Tools/tools/fileon/index.html)

## Running locally

Or you can run it on your device.

Clone the repository:

```bash
git clone https://github.com/wirum/Fast-Tools.git
```

Serve the repository over HTTP using a local server, such as VS Code Live Server, then open `tools/fileon/index.html` through that server. Opening the file directly as a `file://` URL is not supported.

## Built With

HTML, CSS, JavaScript, PDF-lib, Fontkit, DOCX, Mammoth.js, PDF.js, JSZip, and fflate.

## File Interpreter

The File Interpreter is a small internal tool for checking file metadata. It is separate from the main conversion tools. To access it, on the main page, Not the dedicated/tools, click the Brazil flag on the footer. It shall open.

## Credits and AI use

AI tools helped with debugging, research, and English editing. The project code is original.

Thanks to nichtnichtjemand and Lemion for helping with a critical fix during the FileOnV2 release.

## Part of Fast Tools

FileOn is one of the independent tools included in [Fast Tools](../../README.md), a collection of browser-based utilities

## License

MIT License.
