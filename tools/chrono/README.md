# Chrono

Fast-tool's time utility!

## Features

- Timer
- Stopwatch
- Pomodoro
- Live Local time

## Technologies

- HTML
- CSS
- JavaScript

Uses lucide's icons.

## How to use

Open the direct tool link [Here!](https://wirum.github.io/Fast-Tools/tools/chrono/index.html)


### UTC Clock

You don't need to do anything, just open the website and it should show!

### Stopwatch

The first button toggles the stopwatch (running/stopped)
The second button resets the stopwatch
The third and last one marks a lap (reset clears the laps)

And they save on local storage.

### Timer

Enter the time using the `HH:MM:SS.CC` format (Hours : Minutes : Seconds . Centiseconds) or natural shortcuts like `2h 30m 20s` / `15m`

After entering the time, click **Set**, then press the **Play** button.

Quick-add minute buttons can be clicked at any time, even while the timer is running.

Use the clear button on the right to reset the input back to zero.

### Pomodoro Timer

The classic pomodoro.

Now supporting the same flexible input format as the timer!

Break durations scale proportionally to your focus time (automatically set to 20%. For example, a 25 minute focus session gives a 5 minute break, while 50 minutes would give 10).

Play and Reset buttons work just like the other modules, smoothly alternating between  **FOCUS** and **BREAK** states.

### Alarm

Select the time by the time selector on the bottom.

After selecting start the alarm with the play button, if you need to stop it press it again.

To remove the alarm fully, press the erase button on the right.

To add more minutes or remove press the buttons under. They work while the alarm is ongoing.

The display shows how much time is left.

## All of the timers/stopwatch contain the keyboard shortcuts

### R to reset
### Space to start (default is stopwatch)

*Some sounds may be... unexpected.*

*You might not hear them the same way twice.*

*tip: Try a few times..*

## Screenshots

### Current

![Current1](../../assets/Chrono/Current1.png)
![Current2](../../assets/Chrono/Current2.png)
![Current3](../../assets/Chrono/Current3.png)
![Current4](../../assets/Chrono/Current4.png)

### V1
![Pastv1](../../assets/Chrono/V1-1.png)
![Pastv1](../../assets/Chrono/V1-2.png)

### FOR THE REVIEWER

Im open to suggestions! If you see anything that could be done different im more than eager to hear!

## AI USE

Used just a bit for the CSS, the more complex gradients and the glow animation.

A bit in the end to review code to improve some faulty logic that i THOUGHT worked well (turns out codex is smarter lol). Not much was used. And i read through all its awnsers before pasting, and made improvements/changes to its code. No code was pasted without verifying.

And to mask my bad english a bit.. lol (you can clearly see my english isn't of the best)

JS also had some AI help. Not much also.

The most use of AI was to find potential bugs and testing.

## Part of Fast Tools

Chrono is one of the independent tools included in [Fast Tools](../../README.md), a collection of browser-based utilities

## License

MIT License.
