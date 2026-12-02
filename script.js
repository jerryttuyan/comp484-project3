const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originText = document.querySelector("#origin-text p").innerHTML;
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");

// Add leading zero to numbers 9 or below (purely for aesthetics):
function leadingZero(n) {
  return String(n).padStart(2, "0");
}

// Run a standard minute/second/hundredths timer:
let startTime;
let timerInterval;

function runTimer() {
  // performance.now() gives the current time in milliseconds since the page loaded
  const ellapsed = performance.now() - startTime;
  const minutes = Math.floor(ellapsed / 60000);
  const seconds = Math.floor((ellapsed / 1000) % 60);
  const hundredths = Math.floor((ellapsed / 10) % 100);

  theTimer.textContent = [minutes, seconds, hundredths]
    .map(leadingZero)
    .join(":");
}

// Match the text entered with the provided text on the page:
function spellCheck() {
  const typed = testArea.value;

  if (typed === "") {
    // nothing typed yet
    testWrapper.style.borderColor = "grey";
  } else if (typed === originText) {
    // text matches exactly
    testWrapper.style.borderColor = "green";
    runTimer(); // stop the timer when the text matches
    clearInterval(timerInterval);
  } else if (originText.startsWith(typed)) {
    // text matches so far
    testWrapper.style.borderColor = "blue";
  } else {
    // text does not match
    testWrapper.style.borderColor = "red";
  }
}

// Start the timer:
function startTimer() {
  if (testArea.value === "" || startTime !== undefined) return; // Don't start the timer if the test area is empty or if the timer has already started

  startTime = performance.now();
  timerInterval = setInterval(runTimer, 10);
}

// Reset everything:
function reset() {
  clearInterval(timerInterval);
  timerInterval = undefined;
  startTime = undefined;

  testArea.value = "";
  theTimer.textContent = "00:00:00";
  testWrapper.style.borderColor = "grey";
  testArea.focus();
}

// Event listeners for keyboard input and the reset button:

resetButton.addEventListener("click", reset);

testArea.addEventListener("input", () => {
  startTimer();
  spellCheck();
});
