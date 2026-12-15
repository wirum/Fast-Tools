# FileOn - To-Do Roadmap

## How to read the roadmap?

[ ] --> Not started yet
[o] --> Partially made
[x] --> Completed
[?] --> Needs review/check

- [ ] This is the title
    - [ ] This is the steps in detail for the goal

## Phase 1 - Initial Research
- [x] Research .ODT possibility (possible!)
- [x] Check the CSS rules.

## Phase 2 - Navigation & Responsiveness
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

## Phase 3 - Core Conversions
- [x] Solve XML conversion
- [x] Check if dedicated pages' dropdown still works
- [x] Add archive conversion

## Phase 4 - Document Support
- [x] Add .ODT

## Phase 5 - Validation & Preview
- [x] Make all converters refuse unsupported extensions.
- [x] Add ICO conversion
    - [x] Support high-resolution ICO conversion (up to 256×256).
- [x] File preview
    - [x] Add previews for selected images.
    - [x] Display icons for other file types.

## Phase 6 - UI & Documentation
- [x] Add a conversion progress bar.
    - [x] Batch conversion displays individual file progress.
- [x] Add a favicon.
- [x] Enhance README.md.

## Phase 7 - Batch Processing
- [x] Batch conversions
    - [x] Batch processing optimization.
        - [x] Process one file at a time (sequential queue).
        - [x] Display individual file progress.
        - [x] Handle conversion failures without stopping the queue.
        - [x] Allow batch cancellation.
        - [x] Handle large files safely.
    - [x] Multiple conversions.
    - [x] Add multiple files to process everything in a batch.

## Phase 8 - Stability & Reliability
- [x] Investigate queue count inconsistencies (selected files vs. queued files).
- [x] Investigate missing or incorrectly reported conversion failures.
- [o] Improve JSON validation and error handling.
- [x] Detect files whose extensions do not match their actual contents.
- [o] Validate conversion outputs before marking files as completed.
- [ ] Estimate the user's available device RAM using browser-supported APIs.
    - [ ] 4 GB RAM: Show warning at 20 files.
    - [ ] 8 GB RAM: Show warning at 40 files.
    - [ ] 16 GB RAM: Show warning at 80 files.
    - [ ] Scale the threshold proportionally for other detected RAM values.
    - [ ] Use a reasonable fallback when RAM information is unavailable.
- [x] Add a warning after uploading gigantic files
- [ ] *TRY MY BEST to* prevent the browser from crashing on gigantic conversions.
- [x] Retry failed files.
    - [x] Add a retry icon to failed files.
- [x] Improve queue error handling and status management.

## Phase 9 - Logging & Diagnostics
- [o] Improve conversion logs.
    - [ ] Replace full file contents in logs with relevant metadata.
    - [ ] Introduce INFO, WARN and ERROR log levels.
    - [ ] Ensure every queued file has a traceable final status.
- [ ] Conversion log / Conversion summary.
    - [ ] Display all processing information in a file.
    - [ ] Support TXT and CSV exports.

## Phase 10 - Archive Tools
- [o] Online ZIP / UNZIP tool.
- [ ] Convert TAR to TAR.GZ and TAR.GZ to TAR.
- [x] Support drag and drop.
- [o] Extract archives.
- [ ] Download extracted files individually or all at once.
- [ ] Batch download as ZIP after 20 files.
    - [ ] Package multiple results into a ZIP to reduce browser lag.

## Phase 11 - Image Optimization
- [ ] Image compression.
    - [ ] Compress image files to reduce their size.
    - [ ] Add compression quality options.
    - [ ] Support batch image compression.

## Phase 12 - Stress Testing & Validation
- [ ] Repeat large-scale batch conversion tests.
- [ ] Verify selected, queued, completed and failed file counts.
- [ ] Verify conversion output integrity.
- [ ] Test retry functionality.
- [ ] Monitor memory consumption and browser stability.
- [ ] Verify log accuracy and completeness.


## To add in a phase

- [ ] When hovering over images on batch, staying over them for a few seconds a preview pops up over the file name

- [ ] Implement automatic file extension correction based on detected file format.
  - Detect when the actual file format differs from its extension.
  - Automatically rename the file using the detected format.
  - Preserve the original filename for logging and reference.
  - Pass the corrected file to the selected converter.
  - Handle compound extensions such as `.tar.gz`.
  - Avoid automatic correction when format detection is inconclusive.
