# AI Notes — LockIn

## AI Tools Used

I used GitHub Copilot Chat in VS Code to build LockIn, a Pomodoro timer website using HTML, CSS, and JavaScript. I started by asking Copilot to generate a simple timer with 25-minute focus sessions, 5-minute breaks, and basic controls.

In addition to GitHub Copilot, I used ChatGPT to guide me through the development process. Since this was one of my first projects of this kind, ChatGPT helped me break the assignment into smaller steps, understand the code Copilot generated, and figure out what to test. It also helped me review the JavaScript for possible bugs and write more specific prompts when something needed to be fixed or improved. Copilot was responsible for generating and modifying the code, while ChatGPT helped me understand, evaluate, and direct the development process.

After creating the website, I tested its features and used follow-up prompts to improve the code. I added daily and total session tracking, saved progress using localStorage, and a button to clear saved progress. I also improved the Pause/Resume controls and customized the website's design.

Copilot helped me build the project much faster, but testing and reviewing the generated code revealed several problems.

## AI Failure 1: Incorrect Saved Progress Validation

**What went wrong:** Copilot initially wrote code that accepted invalid saved progress. For example, the website could accept 8 completed sessions today even if the total number of completed sessions was only 5. It also accepted invalid date strings.

**Why it happened:** Copilot checked whether the session counts were nonnegative integers, but did not check whether the daily count exceeded the total. It also checked whether the saved date was a string without checking if it represented a real calendar date.

**How I discovered it:** I reviewed the `loadProgress()` function and noticed that the validation might be incomplete. I asked Copilot to test these situations using isolated storage without changing my actual saved progress. The tests confirmed that both invalid values were accepted.

**How I fixed it:** I asked Copilot to add stronger validation. It updated `script.js` to reject impossible session counts and invalid calendar dates. Copilot then reported that its validation tests passed.

## AI Failure 2: Timer Accuracy When Pausing and Resuming

**What went wrong:** The timer gained extra time when repeatedly paused and resumed. In an automated test with 10 pause-and-resume cycles, a 1,500-second focus session required 1,504 seconds of active time.

**Why it happened:** Copilot used `Math.ceil()` to round the remaining time up to a whole second whenever the timer was paused. Each pause could add a fraction of a second back to the timer, which accumulated over multiple pauses.

**How I discovered it:** After reviewing the `pauseTimer()` function, I asked Copilot to run an automated test using a controlled clock. The test confirmed that the timer gained 4 extra seconds after 10 pause-and-resume cycles.

**How I fixed it:** I asked Copilot to preserve fractional seconds internally and only round the time when displaying it on the website. Copilot updated `script.js` and reran the same test. The timer then completed in exactly 1,500 seconds of active time.

## AI Failure 3: Break Timer Could Not Restart

**What went wrong:** When a break session finished, the timer reached 00:00 and displayed a message saying the break was complete. However, the Start button remained enabled even though clicking it could not restart the timer.

**Why it happened:** The `finishTimer()` function left the remaining time at 0 after a break. At the same time, `startTimer()` prevented the timer from starting when the remaining time was 0. Copilot had not properly handled the transition from a completed break to a new focus session.

**How I discovered it:** While reviewing the JavaScript, I noticed that the code did not prepare a new focus session after a break finished. I asked Copilot to investigate and correct this issue.

**How I fixed it:** I asked Copilot to automatically prepare a new 25-minute focus session when a break ends, without starting it automatically. Copilot updated `script.js` so that the timer switches back to Focus mode, the Start button becomes available, and the session counters remain unchanged. Its automated tests for both Focus-to-Break and Break-to-Focus transitions passed.

## Other Improvements

After fixing the main issues, I continued improving the website through smaller prompts.

I changed the Pause button so that it becomes a Resume button when the timer is paused. This made the controls more intuitive because users can resume the timer using the same button instead of clicking Start again.

I also renamed the website from StudyFlow to LockIn, with "lock-in." displayed as the logo. I kept the original lavender color scheme but replaced the decorative icons with simpler outlined icons to make the website look more professional.

Finally, I improved the alignment of the daily and total session counters. Copilot used a three-column layout so that the icons, numbers, and labels line up consistently, even when the counts contain multiple digits.

## What I Learned

This project showed me that AI can generate working code quickly, but it does not always account for every situation. My initial tests covered the main features, but more specific tests revealed issues with data validation, timer accuracy, and transitions between sessions.

I learned that understanding and testing AI-generated code is just as important as generating it. Instead of accepting every response, I had to examine the code, identify possible problems, ask Copilot to test them, and verify its corrections.

I also learned how to improve a project through smaller, specific prompts rather than asking AI to rebuild everything. Overall, Copilot was useful for both development and debugging, but I still needed to make decisions about how the website should work and look.