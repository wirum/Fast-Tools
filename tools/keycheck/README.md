# Keycheck

A simple browser-based keyboard tester that lets you test individual keys, visualize your keyboard input, and switch between other keyboard layouts.

## Features

- **Keyboard Tester:** Detect and visually highlight keys when pressed
- **Test Tracking:** Keep track of which keys have been tested
- **Multiple Layouts:** Supports nine keyboard configurations:
    - Full fize, TKL, and 75% (all of them on ABNT2, US ANSI, and ISO-UK)

## Technologies

- HTML
- CSS
- JavaScript
- Keyboard Events API 

## Images

![Current](../../assets/KeyCheck/Current.png)

## How to use

### The Keyboard tester

1. Open KeyCheck in your browser
2. Press any key on your physical keyboard
3. The corresponding key will be highlighted on the virtual keyboard
4. Release the key to remove its pressed state
5. Previously pressed keys will remain marked

### Changing Keyboard layouts

Use the layout selector below the virtual keyboard.

1. find the **Choose your layout/type** selector
2. Select your keyboard configuration
3. Choose between ABNT2 (Brasil), US ANSI (USA) or ISO-UK (United Kingdom/Europe)
4. Select the corresponding keyboard size: Full-size, TKL or 75%
5. The virtual keyboard will automatically update

### About the Fn key

The Fn key is usually handled by the keyboard's firmware, so it is not triggered as a regular keyboard event in the tool.

Depending on your keyboard model, you may be able to test its combinations using:

- **Fn + Esc:** May toggle Fn Lock
- **Fn + F1-F12:** May trigger secondary functions
- **Fn + other keys:** May activate additional keyboard features

Check your keyboard manufacturer's documentation for supported combinations.

## Running 

### Opening on your browser (Recommended)

Simply open the link below.

[Click me!](https://wirum.github.io/Fast-Tools/tools/keycheck/index.html)

### Running Locally

You can run the project locally using a development server, such as the VS Code Live Server extension

1. Open the project folder in VS Code
2. Open `tools/keycheck/index.html`
3. Start the Live Server
4. KeyCheck shall open in your browser

## Part of Fast-Tools

KeyCheck is part of **Fast-Tools**, a collection of free browser-based utilities designed to make everyday tasks easier.