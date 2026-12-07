# FileOn

A browser-based converter, easy to use, straightforward, and fully processed in your browser. Completely free.

## Features

- Image conversions (PNG, JPG, JPEG, WEBP)
- Document conversions (PDF, DOCX, TXT)
- Data conversions (JSON, XML, CSV)*
- Archive conversions are not supported yet.

*Partially implemented.

## Technologies

- HTML
- CSS
- JavaScript
- Conversion libraries:
  - pdf-lib
  - PDF.js
  - Mammoth 1.11.0
  - DOCX 9.5.3

## How to use

Drag and drop your files or click **"Select Files"** to choose one or more files from the supported formats listed above.

After selecting your files, choose a compatible output format by clicking one of the labeled buttons.

Wait for the conversion to finish and for your file to be downloaded or for your browser to ask for download confirmation (depending on your browser settings).

Once completed, check your selected download folder. Your converted file should be there!

If you want to convert more files, click **"Go Back"** to conveniently return to the first screen.

## Screenshots

### Current

![FileOn screenshot](../../assets/FileOn/Current.png)

## Running locally

You can clone or download this repository and open `index.html` directly in your browser.

You can also access the live version here:

[Open FileOn](https://wirum.github.io/Fast-Tools/tools/fileon/index.html)

## Observations

- When converting files to WEBP or PDF, your browser may open a new tab. This behavior is browser-dependent and cannot currently be controlled by FileOn.
- FileOn also works on mobile devices, but the experience is not fully optimized for mobile screens.
- Some data conversions are still partially implemented.

## Privacy

FileOn processes files directly in your browser. Files are not uploaded to an external server for conversion.

## AI declarations

AI was used for debugging assistance and as a guide for technical research. All project code is original.

## License

MIT License.