# Bugs encountered

## Landing page card

- Missing mobile responsitivity, the icons dont work on mobile
    - Check the CSS rules

## Page

- Missing favicon
    - Create one and add 

## Archive Conversions

- Not even implemented yet
    - Add archive conversion

## Data Conversions

- No JSON --> XML (Error: Invalid XML tag name: 0)
- No CSV --> XML (Error: Invalid XML tag name: 0)
    - Need to add xml conversions

## Document Conversions

- No .odt conversion
    - Add it to documents

## Left sidebar conversion buttons

- Clickable, but doesn't takes you anywhere.
    - Need to make it bring you to specific conversions

## Mobile

- Everything works, but it is not responsive, as the drag'n drop wont ever work on a mobile.
    - Remove the drag drop feature for mobile and add a side menu and a variable dropdown click zone and remove the drop zone 

# To - Do

## Phase 1

- [x] Research .ODT possibility (possible!)
- [x] Check the CSS rules (not found any problem atm)

## Phase 2

- [x] Left sidebar Conversion buttons working
    - [x] Images
    - [x] Archive
    - [x] Documents
    - [x] Data
    - [x] Text
- [X] Add errorModal to the dedicated conversion pages
    - [x] Images
    - [X] Archive
    - [x] Documents
    - [x] Data
    - [x] Text
- [x] Mobile responsiveness
- [x] Mobile icon problem in landing page (not found any problem atm)

## Phase 3

- [x] Solve the XML conversion
- [x] Check if dedicated pages's dropdown still works
- [X] Add archive conversion

## Phase 4

- [x] Add .ODT

## Phase 5

- [x] Make all the converters refuse the extensions that are not supported in FileOn, not only the non-dedicated-page ones
- [x] Add ICO Conversion
    - Add high resolution .ICO conversion (till 256×256)
- [x] File preview
    - Add a preview of the file you have chosen (images)
        - On case of files use icons

## Phase 6

- [x] Add a progression bar for the conversions
    - Batch conversion would have a list of each progress of each file
- [x] Add a favicon (easy)
- [x] Enhance the README.md

## Postponed feature

- [ ] Batch conversions
     - [ ] Batch processing optimization
        - Process one file at a time (sequential queue)
        - Display individual file progress
        - Handle conversion failures without stopping the queue
        - Allow batch cancellation
        - Handle large files safely
    - Multiple conversion
    - Add lots of files to convert everything in a batch

## obs

I started ICO since i couldn't do batch.
