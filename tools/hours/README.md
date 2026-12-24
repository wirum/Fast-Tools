# Hours Calculator

A simple browser-based tool for calculating time, converting time formats, and converting between timezones.

## Features

- **Time Calculator:** Add or subttract two time values.
- **Time Converter:** Convert between 12-hour and 24-hour formats.
- **Timezone Converter:** Convert a date and time between different timezones.

## Images

![Current](../../assets/Hours/Current.png)

## How to use

### Time Calculator

Use this section to add or subtract time values.

1. Enter the first time in the first input
2. Enter the second time in the second input
3. Choose whether to add or subtract the values
4. Click the calculate button
5. The result will appear below

### Time Converter

Use this section to convert between 12-hour and 24-hour formats.

1. Enter a time in the input field
2. Select the desired output format
3. Click convert
4. Click the calculate button
5. The result will appear below

### Timezone Converter

Use this section to convert a date and time between timezones.

1. Enter a time in the input field
2. Optionally, click **Add date** to include a specific date¹*
3. Select the source timezone in the **From** field
4. Select the destination timezone in the **To** field
5. Click **Convert**
6. The converted date and time will appear below


**Note**¹*

When no date is provided, the converter uses the current date as a reference. Including a date is recommended for more accurate timezone conversions, especially around daylight saving time changes.

**Extra** 

If you don't know your timezone, click on "What's my timezone?" and it will fetch your timezone by the browser API, if you're using a VPN it might not be very accurate.

## Running

### Opening on your browser

Simply open the link below

[Click me!](https://wirum.github.io/Fast-Tools/tools/hours/index.html)

### Running Locally

You can run the project locally using a development server, such as the VS Code Live Server extension. 

1. Open the project folder in VS Code
2. Open `tools/hours/index.html`
3. Start the Live Server
4. The hours calculator shall open.

## Testing suite

The project includes an automated test suite, which convers its main features.

Test files located in:

```text
tools/hours/tests/
├── test-cases.js
└── test-engine.js
```

To run the tests:

1. Open the Hours Calculator normally
2. Hit ```F12``` (or what shortcut you use) to open the console
3. Run:

```js
testing();
```

The console should display the results of each test and a summary of how many passed if/how many failed.

## Technologies

- HTML
- CSS
- JavaScript
- Intl API for timezone conversion

## Part of Fast Tools

Hours Calculator is one of the independent tools included in [Fast Tools](../../README.md), a collection of browser-based utilities