# FileOn

**A simple, browser-based file conversion tool.**

FileOn is a free file converter designed to make file conversion simple, accessible, and straightforward. It supports multiple file formats and processes files directly in your browser, without uploading them to external servers.

## Features

- **Image Conversion:** PNG, JPG, JPEG, and WEBP, with ICO available as an output format.
- **SVG Support:** Convert SVG files into raster images and multi-resolution ICO icons. Compatibility with some SVG files may be limited.
- **Document Conversion:** PDF, DOCX, TXT, and ODT.
- **Text Conversion:** TXT, Markdown (MD), and HTML.
- **Data Conversion:** JSON, XML, and CSV.
- **Archive Conversion:** ZIP and TAR.GZ support.
- **Batch Processing:** Convert multiple files in a single operation using a conversion queue.
- **Individual Conversion Options:** Choose output formats independently for each file group.
- **Drag-and-Drop:** Easily add files by dragging them into the upload area.
- **File Validation:** Automatically identifies unsupported file formats before processing.
- **Browser-Based Processing:** Files are processed locally on your device.

*Some conversion features are still under development. SVG conversion is currently experimental.*

## Technologies

- HTML5
- CSS3
- JavaScript (ES Modules)

### Conversion Libraries

- **PDF-lib** 1.17.1
- **Fontkit** 1.1.1
- **DOCX** 9.5.3
- **Mammoth.js** 1.11.0
- **PDF.js** 3.11.174
- **JSZip** 3.10.1
- **fflate** 0.8.2

### External Resources

- **Google Fonts:** Material Symbols

## How It Works

FileOn uses JavaScript and specialized libraries to process files directly within the browser.

The application identifies supported input formats, determines compatible output formats, and performs conversions locally.

For batch operations, files are organized into groups and processed through a conversion queue. Each file has its own conversion status and progress information.

Once a conversion is complete, the resulting file becomes available for download.

No external server is required for file processing.

## How to Use

1. Drag and drop files into the upload area or click **Select Files** to browse your device.
2. Select a compatible output format for each available file group.
3. Start the conversion process.
4. Wait for the queue to finish processing.
5. Download the converted files.

To return to the initial screen and select additional files, click **Go Back**.

## Screenshots

### Current Version

![FileOn screenshot](../../assets/FileOn/Current.png)

## Running Locally

Clone the repository:

```bash
git clone https://github.com/wirum/Fast-Tools.git
```

Open the project directory and navigate to:

```text
tools/fileon/index.html
```

For the best experience, run the project using a local development server, such as the VS Code Live Server extension.

You can also access the live version:

[**Open FileOn**](https://wirum.github.io/Fast-Tools/tools/fileon/index.html)

No installation or build process is currently required.

## Running Regression Tests

The Playwright regression suite lives in `tests/` and runs FileOn through a local static server. It covers initialization and file previews on all five converter pages, catches uncaught JavaScript errors, and exercises drag-and-drop on the text converter.

Install Node.js, then run these commands from the repository root:

```bash
cd tools/fileon/tests
npm ci
npm run install:browsers
npm test
```

The browser installation is only needed once per machine. Use `npm run test:headed` to watch the suite in Chromium.

## Observations

- Large files and batch operations may require significant browser memory, depending on file size, format, and conversion complexity.
- When converting files to WEBP or PDF, your browser may open a new tab. This behavior depends on the browser and cannot currently be controlled by FileOn.
- Conversion compatibility may vary depending on the source file and its internal structure.

## Privacy

FileOn processes files locally within the browser. Files are not uploaded to external servers for conversion.

Your files remain on your device throughout the conversion process.

## AI Declarations

AI tools were used for debugging assistance, technical guidance, formatting grammar (english is not my main language) and research. All project code is original.

The File Interpreter is an internal development utility built with AI assistance. It is not part of the main FileOn conversion experience. (I just kept it because if a reviewer would have the needs to test the metadata, it is easier using my tool there.)

## Special Thanks to

- nichtnichtjemand
- Lemion

For helping me fix a critical issue on FileOnV2 ship.  

## License

This project is licensed under the MIT License.