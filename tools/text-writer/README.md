# Text Writer

A lightweight, browser-based text editor built as part of the Fast Tools project.

Text Writer provides a simple writing environment with basic text statistics, usage tracking, and TXT export. It also integrates with FileOn, allowing users to send their text directly to the document converter for further processing into PDFs or DOCXs.

## Features

- **Text Editor:** Write and edit plain text directly in the browser.
- **Live Statistics:** Displays character, paragraph, and line counts while typing.
- **Writing Time Tracker:** Tracks total usage time through a heartbeat system, detecting user activity and inactivity.
- **Persistent Usage Tracking:** Saves accumulated usage time in localStorage, preserving statistics between sessions.
- **TXT Export:** Download your current text as a TXT file.
- **Tab Indentation:** Insert spaces using the Tab key inside the editor.
- **Focus Mode:** Provides a distraction-free writing environment.
- **FileOn Integration:** Transfer your current text directly to FileOn for conversion into PDF or DOCX.

## Images

![Current](../../assets/Text-Writer/Current.png)

## FileOn Integration

Text Writer communicates with FileOn through the browser's localStorage.

When the user clicks the FileOn link:

1. Text Writer retrieves the current content inside the editor.
2. The content is temporarily stored in localStorage under the key `fileon:incoming-text`.
3. FileOn opens the Document Converter in a new tab.
4. FileOn retrieves the stored content and creates a `document.txt` File object.
5. The generated file is passed to FileOn's regular file-processing pipeline.
6. The temporary localStorage entry is removed.

This allows both tools to communicate without requiring a backend, external API, or server-side file upload. All content transfer and processing happen locally in the browser. No data is sent to an external server.

## Writing Time Tracker

Text Writer includes a heartbeat-based usage tracking system.

- Tracks active usage time through periodic heartbeat updates.
- Detects user interactions such as typing, clicking, and scrolling.
- Stops counting after a period of inactivity.
- Pauses tracking when the browser tab becomes hidden.
- Stores accumulated usage time in localStorage under the key `textWriter:usage`.

The tracker distinguishes between total accumulated usage and the current session.

## Technologies

- HTML5
- CSS3
- JavaScript
- Browser Blob and File APIs
- localStorage
- Page Visibility API

## Project Structure

```text
text-writer/
|-- index.html
|-- style.css
`-- js/
    `-- script.js
```

## Usage

1. Open Text Writer through the Fast Tools website.
2. Write in the editor.
3. Use the live statistics and writing time tracker to monitor your activity.
4. Click **Export TXT** to download your document.
5. Use **Focus Mode** for distraction-free writing.
6. To convert your text into PDF or DOCX, click **Check out FileOn!**. Your text will be transferred automatically to the Document Converter.

## Part of Fast Tools

Text Writer is one of the independent tools included in [Fast Tools](../../README.md), a collection of browser-based utilities.

## License

MIT License.