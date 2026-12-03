let originText = document.querySelector("#origin-text p").textContent;

const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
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
  const elapsed = performance.now() - startTime;
  const minutes = Math.floor(elapsed / 60000);
  const seconds = Math.floor((elapsed / 1000) % 60);
  const hundredths = Math.floor((elapsed / 10) % 100);

  theTimer.textContent = [minutes, seconds, hundredths]
    .map(leadingZero)
    .join(":");

  const wpm =
    elapsed > 0 ? Math.round(testArea.value.length / 5 / (elapsed / 60000)) : 0;
  wpmDisplay.textContent = `${wpm} WPM`;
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
    if (!finished) {
      finished = true;
      const elapsed = performance.now() - startTime;
      saveScore(elapsed);
    }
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
  randomizeText(); // Randomize the text when resetting
  wpmDisplay.textContent = "0 WPM";

  //reset errors
  errors = 0;
  previousText = "";
  errorsDisplay.textContent = "0 errors";

  finished = false;

  testArea.focus();
}

// Event listeners for keyboard input and the reset button:

resetButton.addEventListener("click", reset);

testArea.addEventListener("input", () => {
  startTimer();
  spellCheck();
  countErrors();
});

// Content Randomization:

let textArray = [
  "According to all known laws of aviation, there is no way a bee should be able to fly. Its wings are too small to get its fat little body off the ground. The bee, of course, flies anyway because bees don't care what humans think is impossible.",
  "The FitnessGram Pacer Test is a multistage aerobic capacity test that progressively gets more difficult as it continues. The 20 meter pacer test will begin in 30 seconds. Line up at the start.",
  "Crazy? I Was Crazy Once. They Locked Me In A Room. A Rubber Room. A Rubber Room With Rats. And Rats Make Me Crazy. Crazy? I Was Crazy Once. They Locked Me In A Room. A Rubber Room. A Rubber Room With Rats. And Rats Make Me Crazy",
  "A man has fallen into the river in Lego City. Start the new rescue helicopter. Hey! Build the helicopter, and off to the rescue. Prepare the lifeline, lower the stretcher and make the rescue The new emergency collection from LEGO City.",
  "The mayor asked Jerry to fix traffic. Jerry studied the problem for a week and proposed moving his 8 a.m. class to noon. The city declined to comment.",
  "Jerry trained a pigeon to deliver his homework. It came back with a B and a note that said the argument was strong but the landing needed work.",
  "When aliens asked for proof that Earth was worth saving, Jerry showed them his commit history. They gave us another century and asked him to write a README.",
];

function randomizeText() {
  const randomIndex = Math.floor(Math.random() * textArray.length);
  const randomText = textArray[randomIndex];
  originText = randomText; //updating for spellCheck
  document.querySelector("#origin-text p").textContent = originText; //updating for display
}
randomizeText(); // Randomize the text when the page loads

//wpm calculation
const wpmDisplay = document.querySelector(".wpm");

//errors calculation
let errors = 0;
let previousText = "";
const errorsDisplay = document.querySelector(".errors");

function countErrors() {
  const typed = testArea.value;

  // where the text changed
  let start = 0;
  while (
    start < typed.length &&
    start < previousText.length &&
    typed[start] === previousText[start]
  ) {
    start++;
  }

  // skip unchanged tail
  let end = typed.length;
  let oldEnd = previousText.length;
  while (
    end > start &&
    oldEnd > start &&
    typed[end - 1] === previousText[oldEnd - 1]
  ) {
    end--;
    oldEnd--;
  }

  for (let i = start; i < end; i++) {
    if (typed[i] !== originText[i]) {
      errors++;
    }
  }
  previousText = typed;
  errorsDisplay.textContent = `${errors} errors`;
}

//----
// scores
const scoreKey = "typingTestScores";
const scoreList = document.querySelector("#top-scores");

let scores = JSON.parse(localStorage.getItem(scoreKey) ?? "[]");
let finished = false;

function showScores() {
  scoreList.replaceChildren();
  for (const ms of scores) {
    const item = document.createElement("li");
    item.textContent = `${(ms / 1000).toFixed(2)} seconds`;
    scoreList.append(item);
  }
}

function saveScore(ms) {
  scores.push(ms);
  scores.sort((a, b) => a - b);
  scores = scores.slice(0, 3);
  localStorage.setItem(scoreKey, JSON.stringify(scores));
  showScores();
}

showScores();
