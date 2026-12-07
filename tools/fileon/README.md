# FileOn

A browser-based file converter designed to make file conversion simple, straightforward, and accessible. FileOn allows users to convert images, documents, and structured data files directly in their browser, without uploading files to an external server. Completely free.

## Features

- Image conversions (PNG, JPG, JPEG, WEBP)
- Document conversions (PDF, DOCX, TXT)
- Data conversions (JSON, XML, CSV)*
- Drag-and-drop file selection
- Support for selecting multiple files
- Browser-based file processing
- Archive conversions are not supported yet.

*Some data conversions are still partially implemented.

## Technologies

- HTML
- CSS
- JavaScript

**Conversion libraries:**
- pdf-lib
- PDF.js
- Mammoth 1.11.0
- DOCX 9.5.3

## How it works

FileOn uses JavaScript and specialized conversion libraries to process files directly within the browser.

The application identifies supported input formats, checks compatible output formats, and performs the conversion locally. Once completed, the converted file is made available for download.

No external server is required for file conversion.

## How to use

1. Drag and drop your files into the upload area or click **Select Files** to choose one or more files.
2. Select a compatible output format using the available format buttons.
3. Wait for the conversion process to finish.
4. Download your converted files from your browser.

To convert additional files, click **Go Back** to return to the initial screen.

## Screenshots

### Current version

![FileOn screenshot](../../assets/FileOn/Current.png)

## Running locally

You can clone or download this repository and open `index.html` directly in your browser.

You can also access the live version here:

[Open FileOn](https://wirum.github.io/Fast-Tools/tools/fileon/index.html)

No installation or build process is currently required.

## Observations

- When converting files to WEBP or PDF, your browser may open a new tab. This behavior is browser-dependent and cannot currently be controlled by FileOn.
- FileOn also works on mobile devices, but the experience is not fully optimized for mobile screens.
- Some data conversions are still partially implemented.
- Archive conversions are not currently available.

## Privacy

FileOn processes files directly in your browser. Files are not uploaded to an external server for conversion.

## AI declarations

AI was used for debugging assistance and as a guide for research. All project code is original.

## License

MIT License.