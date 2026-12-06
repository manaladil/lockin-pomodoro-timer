const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

const timerDisplay = document.querySelector("#timer-display");
const timerStatus = document.querySelector("#timer-status");
const dailySessionCountDisplay = document.querySelector("#daily-session-count");
const totalSessionCountDisplay = document.querySelector("#total-session-count");
const startButton = document.querySelector("#start-button");
const pauseButton = document.querySelector("#pause-button");
const resetButton = document.querySelector("#reset-button");
const focusModeButton = document.querySelector("#focus-mode");
const breakModeButton = document.querySelector("#break-mode");
const clearProgressButton = document.querySelector("#clear-progress-button");

let currentMode = "focus";
let remainingSeconds = FOCUS_SECONDS;
let dailySessions = 0;
let totalSessions = 0;
let progressDate = getTodayDate();
let intervalId = null;
let timerEndsAt = null;
let dailyResetTimeoutId = null;

const PROGRESS_STORAGE_KEY = "studyFlowProgress";

// Use the browser's local date so the daily count follows the user's time zone.
function getTodayDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Check both the YYYY-MM-DD format and that the date exists on the calendar.
function isValidDateString(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Load saved totals. Invalid or unavailable saved data is reported in the timer status.
function loadProgress() {
  let savedProgress;

  try {
    savedProgress = localStorage.getItem(PROGRESS_STORAGE_KEY);
  } catch (error) {
    timerStatus.textContent = "Saved progress is unavailable in this browser.";
    return;
  }

  if (savedProgress === null) {
    return;
  }

  let progress;
  try {
    progress = JSON.parse(savedProgress);
  } catch (error) {
    timerStatus.textContent = "Saved progress could not be read.";
    return;
  }

  const hasValidCounts =
    progress &&
    Number.isInteger(progress.dailySessions) &&
    progress.dailySessions >= 0 &&
    Number.isInteger(progress.totalSessions) &&
    progress.totalSessions >= 0 &&
    progress.dailySessions <= progress.totalSessions &&
    isValidDateString(progress.date);

  if (!hasValidCounts) {
    timerStatus.textContent = "Saved progress is invalid and could not be loaded.";
    return;
  }

  dailySessions = progress.dailySessions;
  totalSessions = progress.totalSessions;
  progressDate = progress.date;
}

// Save both counters and their date together as one small localStorage record.
function saveProgress() {
  const progress = {
    date: progressDate,
    dailySessions,
    totalSessions,
  };

  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch (error) {
    timerStatus.textContent = "Study progress could not be saved in this browser.";
    return false;
  }
}

function updateProgressDisplay() {
  dailySessionCountDisplay.textContent = String(dailySessions);
  totalSessionCountDisplay.textContent = String(totalSessions);
}

// Start a fresh daily count when the local calendar date changes, keeping the total.
function resetDailyCountIfNeeded() {
  const today = getTodayDate();
  if (progressDate === today) {
    return;
  }

  progressDate = today;
  dailySessions = 0;
  updateProgressDisplay();
  saveProgress();
}

// Schedule the date check for midnight, and check again when the page gets focus.
function scheduleDailyReset() {
  if (dailyResetTimeoutId !== null) {
    clearTimeout(dailyResetTimeoutId);
  }

  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const delayUntilMidnight = nextMidnight.getTime() - now.getTime() + 50;

  dailyResetTimeoutId = setTimeout(() => {
    resetDailyCountIfNeeded();
    scheduleDailyReset();
  }, delayUntilMidnight);
}

// Show the remaining time as minutes and seconds, and announce it accessibly.
function updateTimerDisplay() {
  const displaySeconds = Math.ceil(remainingSeconds);
  const minutes = Math.floor(displaySeconds / 60);
  const seconds = displaySeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  timerDisplay.textContent = formattedTime;
  timerDisplay.setAttribute("aria-label", `${minutes} minutes ${seconds} seconds`);
}

// Keep the selected mode and its matching starting time in sync.
function selectMode(mode) {
  stopTimer();
  currentMode = mode;
  remainingSeconds = mode === "focus" ? FOCUS_SECONDS : BREAK_SECONDS;

  focusModeButton.classList.toggle("active", mode === "focus");
  focusModeButton.setAttribute("aria-pressed", String(mode === "focus"));
  breakModeButton.classList.toggle("active", mode === "break");
  breakModeButton.setAttribute("aria-pressed", String(mode === "break"));

  document.querySelector("#timer-heading").textContent =
    mode === "focus" ? "time to lock in." : "Time for a break";
  timerStatus.textContent = "Ready when you are";
  startButton.disabled = false;
  pauseButton.disabled = true;
  pauseButton.textContent = "Pause";
  updateTimerDisplay();
}

// Stop the interval without changing the saved time.
function stopTimer() {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

// Check the clock instead of subtracting one on each tick, so delays don't
// make the timer drift. The guard prevents multiple intervals from starting.
function startTimer() {
  if (intervalId !== null || remainingSeconds <= 0) {
    return;
  }

  timerEndsAt = Date.now() + remainingSeconds * 1000;
  timerStatus.textContent = currentMode === "focus" ? "You're doing great — stay focused" : "Take a moment for yourself";
  startButton.disabled = true;
  pauseButton.disabled = false;
  pauseButton.textContent = "Pause";

  intervalId = setInterval(() => {
    remainingSeconds = Math.max(0, (timerEndsAt - Date.now()) / 1000);
    updateTimerDisplay();

    if (remainingSeconds === 0) {
      finishTimer();
    }
  }, 250);
}

// Pause preserves fractional seconds so Start can continue from the exact time.
function pauseTimer() {
  if (intervalId === null) {
    return;
  }

  remainingSeconds = Math.max(0, (timerEndsAt - Date.now()) / 1000);
  stopTimer();
  updateTimerDisplay();
  timerStatus.textContent = "Paused";
  startButton.disabled = true;
  pauseButton.disabled = false;
  pauseButton.textContent = "Resume";

  if (remainingSeconds === 0) {
    finishTimer();
  }
}

// Count completed focus sessions only, then make the break timer ready.
function finishTimer() {
  stopTimer();
  remainingSeconds = 0;
  updateTimerDisplay();
  startButton.disabled = false;
  pauseButton.disabled = true;
  pauseButton.textContent = "Pause";

  if (currentMode === "focus") {
    resetDailyCountIfNeeded();
    dailySessions += 1;
    totalSessions += 1;
    updateProgressDisplay();
    const progressSaved = saveProgress();
    selectMode("break");
    timerStatus.textContent = progressSaved
      ? "Focus session complete — time for a break!"
      : "Focus session complete, but progress could not be saved.";
  } else {
    selectMode("focus");
    timerStatus.textContent = "Break complete — ready to focus again?";
  }
}

// Reset only the current timer; completed sessions stay counted.
function resetTimer() {
  selectMode(currentMode);
}

// Clear only saved study progress; the currently selected timer is left alone.
function clearProgress() {
  if (!window.confirm("Clear all saved study progress?")) {
    return;
  }

  dailySessions = 0;
  totalSessions = 0;
  progressDate = getTodayDate();
  updateProgressDisplay();

  if (saveProgress()) {
    timerStatus.textContent = "Saved study progress cleared.";
  }
}

startButton.addEventListener("click", startTimer);
pauseButton.addEventListener("click", () => {
  if (pauseButton.textContent === "Resume") {
    startTimer();
  } else {
    pauseTimer();
  }
});
resetButton.addEventListener("click", resetTimer);
focusModeButton.addEventListener("click", () => selectMode("focus"));
breakModeButton.addEventListener("click", () => selectMode("break"));
clearProgressButton.addEventListener("click", clearProgress);

loadProgress();
resetDailyCountIfNeeded();
updateProgressDisplay();
scheduleDailyReset();
window.addEventListener("focus", () => {
  resetDailyCountIfNeeded();
  scheduleDailyReset();
});
updateTimerDisplay();
