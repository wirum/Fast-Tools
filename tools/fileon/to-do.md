# FileOn - To-Do Roadmap

## How to read the roadmap?

[ ] --> Not started yet  
[o] --> Partially made  
[x] --> Completed  
[?] --> Needs review/check

- [ ] This is the title
    - [ ] These are the steps in detail for the goal

## Phase 1
- [x] Research .ODT possibility (possible!)
- [x] Check the CSS rules.

## Phase 2
- [x] Left sidebar conversion buttons working
    - [x] Images
    - [x] Archive
    - [x] Documents
    - [x] Data
    - [x] Text
- [x] Add errorModal to dedicated conversion pages
    - [x] Images
    - [x] Archive
    - [x] Documents
    - [x] Data
    - [x] Text
- [x] Mobile responsiveness
- [x] Mobile icon problem in landing page.

## Phase 3
- [x] Solve XML conversion
- [x] Check if dedicated pages' dropdown still works
- [x] Add archive conversion

## Phase 4
- [x] Add .ODT

## Phase 5
- [x] Make all converters refuse unsupported extensions.
- [x] Add ICO conversion
    - [x] Support high-resolution ICO conversion (up to 256×256).
- [x] File preview
    - [x] Add previews for selected images.
    - [x] Display icons for other file types.

## Phase 6
- [x] Add a conversion progress bar.
    - [x] Batch conversion displays individual file progress.
- [x] Add a favicon.
- [x] Enhance README.md.

## Phase 7
- [x] Batch conversions
    - [x] Batch processing optimization.
        - [x] Process one file at a time (sequential queue).
        - [x] Display individual file progress.
        - [x] Handle conversion failures without stopping the queue.
        - [x] Allow batch cancellation.
        - [x] Handle large files safely.
    - [x] Multiple conversions.
    - [x] Add multiple files to process everything in a batch.

## Phase 8
- [x] Investigate queue count inconsistencies (selected files vs. queued files).
- [x] Investigate missing or incorrectly reported conversion failures.
- [x] Improve JSON validation and error handling.
- [x] Detect files whose extensions do not match their actual contents.
- [x] Validate conversion outputs before marking files as completed.
- [x] Estimate the user's available device RAM using browser-supported APIs.
    - [x] 4 GB RAM: Show warning at 20 files.
    - [x] 8 GB RAM: Show warning at 40 files.
    - [x] 16 GB RAM: Show warning at 80 files.
    - [x] Scale the threshold proportionally for other detected RAM values.
    - [x] Use a reasonable fallback when RAM information is unavailable.
- [x] Add a warning after uploading gigantic files.
- [x] Retry failed files.
    - [x] Add a retry icon to failed files.
- [x] Improve queue error handling and status management.
- [x] When hovering over images on batch, staying over them for a few seconds a preview pops up over the file name.

## Phase 9
- [x] Improve conversion logs.
    - [x] Replace full file contents in logs with relevant metadata.
    - [x] Introduce INFO, WARN and ERROR log levels.
    - [x] Ensure every queued file has a traceable final status.
- [x] Conversion log / Conversion summary.
    - [x] Display all processing information in a file.
    - [x] Support TXT and CSV exports.
    - [x] HTML exports.
        - [x] Generate a styled HTML report with processing statistics and conversion history.

## Phase 10
- [x] Online ZIP / UNZIP tool.
    - [x] File Tools integration.
        - [x] Create a dedicated Zip Tool page.
        - [x] Add Zip Tool to the File Tools navigation dropdown.
    - [x] ZIP.
        - [x] Implement ZIP compression.
        - [x] Add download for compressed archives.
    - [x] UNZIP.
        - [x] Move existing extraction functionality to the new page.
        - [x] Preserve individual file downloads.
    - [x] Unified interface.
        - [x] Integrate ZIP and UNZIP into the same page.
        - [x] Add mode selection between ZIP and UNZIP.
    - [x] Add a fileInfo like the other conversions
        
- [x] Convert TAR to TAR.GZ and TAR.GZ to TAR.
- [x] Support drag and drop.
- [x] Extract archives.
- [x] Download extracted files individually or all at once.

- [x] Review CSS rules

## Phase 11
- [x] Simplify queue display for large batches ~~(100+ files).~~ Now it obeys the limit from phase 8 (i forgot the function name bruh)
    - [x] Group files by extension.
    - [x] Display the extension and total count instead of individual filenames.
    - [x] Preserve individual file information internally.
    - [x] Keep logs and download references intact.
- [x] Improve batch download management.
    - [x] Automatically package results into ZIP when a file type exceeds 35 files in a batch.
    - [x] Generate separate ZIP files for each qualifying extension.
    - [x] Keep individual downloads available for file types with 35 or fewer results.
    - [x] Preserve original filenames inside ZIP archives.

## Phase 12
- [x] Image compression.
    - [x] Compress image files to reduce their size.
    - [x] Add compression quality options.
    - [x] Support batch image compression.

- [ ] Add "Converted by FileOn" metadata to supported image formats

## Phase 13

- [ ] Implement automatic file extension correction based on detected file format.
    - Detect when the actual file format differs from its extension.
    - Automatically rename the file using the detected format.
    - Preserve the original filename for logging and reference.
    - Pass the corrected file to the selected converter.
    - Handle compound extensions such as `.tar.gz`.
    - Avoid automatic correction when format detection is inconclusive.

- [ ] Direct Folder Extraction (File System Access API)
    - Request permission to access a destination folder.
    - Recreate the original directory structure.
    - Write extracted files directly into their respective folders.
    - Validate archive paths to prevent directory traversal.
    - Add browser compatibility detection.
    - Keep individual downloads as a fallback for unsupported browsers (e.g. Firefox).

## Phase 14 (one day.. lol)
- [ ] Repeat large-scale batch conversion tests.
- [ ] Verify selected, queued, completed and failed file counts.
- [ ] Verify conversion output integrity.
- [ ] Test retry functionality.
- [ ] Monitor memory consumption and browser stability.
- [ ] Investigate browser crashes during gigantic conversions.
    - [ ] Identify memory-intensive conversion operations.
    - [ ] Investigate DOM rendering overhead during large batches.
    - [ ] Evaluate Web Workers where appropriate.
    - [ ] Investigate memory cleanup and resource disposal.
    - [ ] Evaluate whether large files can be processed in smaller chunks.
- [ ] Verify log accuracy and completeness.

