# LockIn — Pomodoro Study Timer

LockIn is a simple Pomodoro timer website designed to help students stay focused, take regular breaks, and track their study progress.

**Live Website:** https://manaladil.github.io/lockin-pomodoro-timer/

## Features

- 25-minute focus sessions and 5-minute breaks
- Start, Pause, Resume, and Reset controls
- Daily and total completed study-session counters
- Progress saved automatically using browser localStorage
- Daily session counter that resets on a new day
- Option to clear saved study progress
- Minimalist lavender-themed interface

## How to Run

1. Download or clone this repository.
2. Open the project folder.
3. Open `index.html` in a web browser.
4. Select Focus or Break and click Start to begin.

No installation, external libraries, or accounts are required.

## Technologies Used

- HTML
- CSS
- JavaScript
- GitHub Copilot Chat (AI coding assistant)

## How It Works

LockIn uses the Pomodoro technique to divide studying into focused work sessions and short breaks. Each completed focus session increases the study-session counters. The website uses localStorage to remember completed sessions even after the browser is refreshed or closed.

## AI Development Process

I built this project using GitHub Copilot Chat in Visual Studio Code, with ChatGPT guiding me through the development process. Copilot helped generate and modify the code, while ChatGPT helped me plan the project, understand the code, and figure out what to test.

During development, I identified and fixed three issues involving saved-data validation, timer accuracy when pausing and resuming, and the timer not resetting properly after a break.

For a detailed explanation of these AI-generated mistakes and how I corrected them, see [AI-NOTES.md](AI-NOTES.md).

## Screenshot

![LockIn Pomodoro Timer](screenshots/lockin.png)
