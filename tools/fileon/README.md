# FileOn

**A simple, browser-based file conversion tool.**

FileOn is a free file converter designed to make file conversion simple, accessible, and straightforward. It allows users to convert different file formats directly in their browser, without uploading files to external servers.

## Features

- **Image Conversion:** PNG, JPG, JPEG, and WEBP, with ICO available as an output format.
- **Experimental SVG Support:** SVG files can be converted to multi-resolution ICO icons. Compatibility with some SVG files may be limited.
- **Document Conversion:** PDF, DOCX, TXT, and ODT.
- **Text Conversion:** TXT, Markdown (MD), and HTML.
- **Data Conversion:** JSON, XML, and CSV.
- **Archive Conversion:** ZIP and TAR.GZ support.
- Drag-and-drop file selection.
- Multiple file selection.
- Individual conversion options for selected files.
- Browser-based file processing.

*Some conversion features are still under development. SVG to ICO conversion is currently experimental.*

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

- **Google Fonts** (Material Symbols)

## How It Works

FileOn uses JavaScript and specialized libraries to process files directly within the browser.

The application identifies supported input formats, determines compatible output formats, and performs conversions locally.

Once the conversion is complete, the resulting file becomes available for download.

No external server is required for file processing.

## How to Use

1. Drag and drop files into the upload area or click **Select Files** to browse your device.
2. Select a compatible output format from the available conversion options.
3. Wait for the conversion to finish.
4. Download the converted file.

To return to the initial screen and select additional files, click **Go Back**.

## Screenshots

### Current Version

![FileOn screenshot](../../assets/FileOn/Current.png)

## Running Locally

Clone or download the repository:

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

## Observations

- When converting files to WEBP or PDF, your browser may open a new tab. This behavior depends on the browser and cannot currently be controlled by FileOn.

## Privacy

FileOn processes files locally within the browser. Files are not uploaded to external servers for conversion.

Your files remain on your device throughout the conversion process.

## AI Declarations

AI tools were used for debugging assistance, technical guidance, and research. All project code is original.

## License

This project is licensed under the MIT License.