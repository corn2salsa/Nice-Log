const weekRange = document.getElementById("week-range");
const lastWeekButton = document.getElementById("last-week-button");
const trackerContainers = document.querySelectorAll("[data-tracker]");
const outreachList = document.getElementById("outreach-list");
const niceThingsList = document.getElementById("nice-things-list");
const outreachInput = document.getElementById("outreach-input");
const niceThingInput = document.getElementById("nice-thing-input");
const showOutreachInputButton = document.getElementById("show-outreach-input");
const showNiceThingInputButton = document.getElementById("show-nice-thing-input");
const outreachAddEntryWrapper = document.getElementById("outreach-add-entry-wrapper");
const goalsList = document.getElementById("goals-list");
const goalsModal = document.getElementById("goals-modal");
const openGoalsModalButton = document.getElementById("open-goals-modal");
const saveGoalsButton = document.getElementById("save-goals-button");
const goalInputs = document.querySelectorAll("[data-goal-input]");

const defaultGoals = {
  stretches: 6,
  workouts: 3,
  sketches: 2,
  applications: 10,
  outreach: 3,
  "nice-things": 5,
};

const goalLabels = {
  stretches: "Stretches",
  workouts: "Workouts",
  sketches: "Sketches",
  applications: "Applications",
  outreach: "Outreach",
  "nice-things": "Nice Things",
};

const gradeModal = document.getElementById("grade-modal");
const openGradeModalButton = document.getElementById("open-grade-modal");
const saveGradeWeightsButton = document.getElementById(
  "save-grade-weights-button"
);
const gradeWeightInputs = document.querySelectorAll("[data-grade-weight]");
const gradePercentTotal = document.getElementById("grade-percent-total");
const weeklyGrade = document.getElementById("weekly-grade");
const weeklyScore = document.getElementById("weekly-score");

const defaultGradeWeights = {
  stretches: 5,
  workouts: 10,
  sketches: 15,
  applications: 30,
  outreach: 15,
  "nice-things": 25,
};

const oneWeekInMilliseconds = 7 * 24 * 60 * 60 * 1000;
const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];

let currentWeekStart = getStartOfWeek(new Date());

function getStartOfWeek(date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  result.setDate(result.getDate() - result.getDay());
  return result;
}

function formatDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${month}/${day}`;
}

function formatFullDate(date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function renderWeekRange() {
  const weekEnd = new Date(currentWeekStart);
  weekEnd.setDate(currentWeekStart.getDate() + 6);
  weekRange.textContent = `${formatDate(currentWeekStart)}-${formatDate(weekEnd)}`;
}

function getWeekKey() {
  return currentWeekStart.toISOString().slice(0, 10);
}

function getTrackerStorageKey(trackerName) {
  return `nice-log-${trackerName}-${getWeekKey()}`;
}

function getEntryStorageKey(entryType) {
  return `nice-log-${entryType}-${getWeekKey()}`;
}
function loadGoalSettings() {
  const savedGoals = JSON.parse(localStorage.getItem("nice-log-goals") || "{}");

  return {
    ...defaultGoals,
    ...savedGoals,
  };
}

function getActiveTrackerCount(trackerName) {
  const container = document.querySelector(`[data-tracker="${trackerName}"]`);

  if (!container) {
    return 0;
  }

  return [...container.children].filter((square) =>
    square.classList.contains("active")
  ).length;
}

function getCompletionCount(goalName) {
  if (goalName === "outreach" || goalName === "nice-things") {
    return loadEntries(goalName).length;
  }

  return getActiveTrackerCount(goalName);
}

function loadGradeWeights() {
  const savedWeights = JSON.parse(
    localStorage.getItem("nice-log-grade-weights") || "{}"
  );

  return {
    ...defaultGradeWeights,
    ...savedWeights,
  };
}

function getPointsPerCompletion(categoryName, customWeight = null) {
  const goals = loadGoalSettings();
  const weights = loadGradeWeights();

  const weeklyGoal = Number(goals[categoryName]) || 0;

  const percentage =
    customWeight === null
      ? Number(weights[categoryName]) || 0
      : Number(customWeight) || 0;

  if (weeklyGoal <= 0) {
    return 0;
  }

  return (percentage / weeklyGoal) * 147;
}

function getTotalEarnedPoints() {
  return Object.keys(goalLabels).reduce((total, categoryName) => {
    const completed = getCompletionCount(categoryName);
    const pointsPerCompletion = getPointsPerCompletion(categoryName);

    return total + completed * pointsPerCompletion;
  }, 0);
}

function getElapsedDaysInSelectedWeek() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const selectedWeekStart = new Date(currentWeekStart);
  selectedWeekStart.setHours(0, 0, 0, 0);

  const selectedWeekEnd = new Date(selectedWeekStart);
  selectedWeekEnd.setDate(selectedWeekStart.getDate() + 6);

  if (today < selectedWeekStart) {
    return 1;
  }

  if (today > selectedWeekEnd) {
    return 7;
  }

  const elapsedMilliseconds = today.getTime() - selectedWeekStart.getTime();
  const elapsedDays = Math.floor(
    elapsedMilliseconds / (24 * 60 * 60 * 1000)
  );

  return elapsedDays + 1;
}

function getGradeFromPoints(earnedPoints, aThreshold) {
  if (aThreshold <= 0) {
    return "F";
  }

  const gradePercentage = earnedPoints / aThreshold;

  if (gradePercentage >= 1) {
    return "A";
  }

  if (gradePercentage >= 0.8) {
    return "B";
  }

  if (gradePercentage >= 0.7) {
    return "C";
  }

  if (gradePercentage >= 0.6) {
    return "D";
  }

  return "F";
}

function renderGrade() {
  const earnedPoints = getTotalEarnedPoints();
  const elapsedDays = getElapsedDaysInSelectedWeek();
  const aThreshold = elapsedDays * 1000;
  const letterGrade = getGradeFromPoints(earnedPoints, aThreshold);

  weeklyGrade.textContent = letterGrade;

  weeklyScore.textContent =
    `${Math.round(earnedPoints).toLocaleString()} / ` +
    `${aThreshold.toLocaleString()} points`;

  weeklyGrade.dataset.grade = letterGrade;
}

function updateGradeWeightPreview() {
  let totalPercentage = 0;

  gradeWeightInputs.forEach((input) => {
    const categoryName = input.dataset.gradeWeight;
    const percentage = Math.max(0, Number(input.value) || 0);

    totalPercentage += percentage;

    const pointPreview = document.querySelector(
      `[data-point-preview="${categoryName}"]`
    );

    const points = getPointsPerCompletion(categoryName, percentage);

    pointPreview.textContent =
      `${Math.round(points).toLocaleString()} points each`;
  });

  const isValidTotal = totalPercentage === 100;

  gradePercentTotal.textContent = `Total: ${totalPercentage}%`;
  gradePercentTotal.classList.toggle("invalid", !isValidTotal);

  saveGradeWeightsButton.disabled = !isValidTotal;
}

function populateGradeWeightInputs() {
  const weights = loadGradeWeights();

  gradeWeightInputs.forEach((input) => {
    input.value = weights[input.dataset.gradeWeight];
  });

  updateGradeWeightPreview();
}

function saveGradeWeights() {
  const updatedWeights = {};

  gradeWeightInputs.forEach((input) => {
    const percentage = Math.max(0, Number(input.value) || 0);

    updatedWeights[input.dataset.gradeWeight] = percentage;
  });

  const totalPercentage = Object.values(updatedWeights).reduce(
    (total, percentage) => total + percentage,
    0
  );

  if (totalPercentage !== 100) {
    return;
  }

  localStorage.setItem(
    "nice-log-grade-weights",
    JSON.stringify(updatedWeights)
  );

  gradeModal.classList.add("hidden");

  renderGrade();
}

function renderGoals() {
  const goals = loadGoalSettings();

  goalsList.innerHTML = "";

  Object.entries(goalLabels).forEach(([trackerName, label]) => {
    const goal = Number(goals[trackerName]) || 0;
const completed = getCompletionCount(trackerName);

    const progress = goal === 0
      ? 0
      : Math.min((completed / goal) * 100, 100);

    const row = document.createElement("div");
    row.className = "goal-row";

    const labelElement = document.createElement("span");
    labelElement.className = "goal-label";
    labelElement.textContent = label;

    const box = document.createElement("div");
    box.className = "goal-box";
    box.style.setProperty("--goal-progress", `${progress}%`);
    box.setAttribute("aria-label", `${label}: ${completed} of ${goal} completed`);

    const fill = document.createElement("span");
    fill.className = "goal-progress-fill";

    const number = document.createElement("span");
    number.className = "goal-number";
    number.textContent = goal;

    box.append(fill, number);
    row.append(labelElement, box);
    goalsList.appendChild(row);
  });
}

function populateGoalInputs() {
  const goals = loadGoalSettings();

  goalInputs.forEach((input) => {
    input.value = goals[input.dataset.goalInput];
  });
}

function saveGoalSettings() {
  const updatedGoals = {};

  goalInputs.forEach((input) => {
    const value = Math.max(0, Number(input.value) || 0);
    updatedGoals[input.dataset.goalInput] = value;
  });

  localStorage.setItem("nice-log-goals", JSON.stringify(updatedGoals));

  goalsModal.classList.add("hidden");
  renderGoals();
}

function createTrackerSquare(trackerName, index, label = "") {
  const button = document.createElement("button");
  button.className = label ? "day-square" : "tracker-square";
  button.type = "button";
  button.dataset.index = String(index);
  button.setAttribute("aria-pressed", "false");

  if (label) {
    const span = document.createElement("span");
    span.textContent = label;
    button.appendChild(span);
  }

  button.addEventListener("click", () => {
    const isActive = button.classList.toggle("active");
    button.setAttribute("aria-pressed", String(isActive));
    saveTrackerData(trackerName);
  });

  return button;
}

function buildTrackers() {
  trackerContainers.forEach((container) => {
    const trackerName = container.dataset.tracker;
    const trackerCount = container.classList.contains("day-grid")
      ? dayLabels.length
      : Number(container.dataset.count);

    container.innerHTML = "";

    for (let index = 0; index < trackerCount; index += 1) {
      const label = container.classList.contains("day-grid") ? dayLabels[index] : "";
      container.appendChild(createTrackerSquare(trackerName, index, label));
    }
  });
}

function saveTrackerData(trackerName) {
  const container = document.querySelector(`[data-tracker="${trackerName}"]`);

  const activeIndexes = [...container.children]
    .map((square, index) => (square.classList.contains("active") ? index : null))
    .filter((index) => index !== null);

  localStorage.setItem(
    getTrackerStorageKey(trackerName),
    JSON.stringify(activeIndexes)
  );

  updateExpiredDaySquares();
  renderGoals();
  renderGrade();
}

function loadTrackerData() {
  trackerContainers.forEach((container) => {
    const trackerName = container.dataset.tracker;

    const savedIndexes = JSON.parse(
      localStorage.getItem(getTrackerStorageKey(trackerName)) || "[]"
    );

    [...container.children].forEach((square, index) => {
      const isActive = savedIndexes.includes(index);

      square.classList.toggle("active", isActive);
      square.setAttribute("aria-pressed", String(isActive));
    });
  });

  updateExpiredDaySquares();
  renderGoals();
  renderGrade();
}

function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isBeforeToday(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dateToCheck = new Date(date);
  dateToCheck.setHours(0, 0, 0, 0);

  return dateToCheck < today;
}

function updateExpiredDaySquares() {
  document.querySelectorAll(".day-grid").forEach((container) => {
    [...container.children].forEach((square, index) => {
      const squareDate = new Date(currentWeekStart);
      squareDate.setDate(currentWeekStart.getDate() + index);

      const isCompleted = square.classList.contains("active");
      const isExpired = isBeforeToday(squareDate) && !isCompleted;

      square.dataset.date = getLocalDateKey(squareDate);
      square.classList.toggle("expired", isExpired);
    });
  });
}

function loadEntries(entryType) {
  return JSON.parse(localStorage.getItem(getEntryStorageKey(entryType)) || "[]");
}

function saveEntries(entryType, entries) {
  localStorage.setItem(getEntryStorageKey(entryType), JSON.stringify(entries));
}

function renderOutreachEntries() {
  outreachList.innerHTML = "";

  loadEntries("outreach").forEach((name) => {
    const chip = document.createElement("span");
    chip.className = "entry-chip";
    chip.textContent = name;
    outreachList.appendChild(chip);
  });

  outreachList.appendChild(outreachAddEntryWrapper);
}

function renderNiceThings() {
  niceThingsList.innerHTML = "";

  loadEntries("nice-things").forEach((entry) => {
    const card = document.createElement("div");
    card.className = "nice-thing-card";
    card.textContent = entry.text;
    niceThingsList.appendChild(card);
  });
}

function addOutreachName() {
  const name = outreachInput.value.trim();

  if (!name) {
    return;
  }

  const names = loadEntries("outreach");
  names.push(name);
  saveEntries("outreach", names);

  outreachInput.value = "";
  outreachInput.classList.add("hidden");
  renderOutreachEntries();
  renderGoals();
  renderGrade();
}

function addNiceThing() {
  const text = niceThingInput.value.trim();

  if (!text) {
    return;
  }

  const entry = {
    text,
    createdAt: new Date().toISOString(),
    displayDate: formatFullDate(new Date()),
  };

  const weeklyEntries = loadEntries("nice-things");
  weeklyEntries.push(entry);
  saveEntries("nice-things", weeklyEntries);

  const allNiceThings = JSON.parse(localStorage.getItem("nice-log-all-nice-things") || "[]");
  allNiceThings.push(entry);
  localStorage.setItem("nice-log-all-nice-things", JSON.stringify(allNiceThings));

  niceThingInput.value = "";
niceThingInput.classList.add("hidden");
renderNiceThings();
renderGoals();
renderGrade();
}

showOutreachInputButton.addEventListener("click", () => {
  outreachInput.classList.remove("hidden");
  outreachInput.focus();
});

showNiceThingInputButton.addEventListener("click", () => {
  niceThingInput.classList.remove("hidden");
  niceThingInput.focus();
});

outreachInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addOutreachName();
  }
});

niceThingInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    addNiceThing();
  }
});

lastWeekButton.addEventListener("click", () => {
  currentWeekStart = new Date(currentWeekStart.getTime() - oneWeekInMilliseconds);
  renderWeekRange();
  loadTrackerData();
  renderOutreachEntries();
  renderNiceThings();
});

openGoalsModalButton.addEventListener("click", () => {
  populateGoalInputs();
  goalsModal.classList.remove("hidden");
});

saveGoalsButton.addEventListener("click", () => {
  saveGoalSettings();
});

goalsModal.addEventListener("click", (event) => {
  if (event.target === goalsModal) {
    goalsModal.classList.add("hidden");
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    goalsModal.classList.add("hidden");
    gradeModal.classList.add("hidden");
  }
});

openGradeModalButton.addEventListener("click", () => {
  populateGradeWeightInputs();
  gradeModal.classList.remove("hidden");
});

saveGradeWeightsButton.addEventListener("click", () => {
  saveGradeWeights();
});

gradeModal.addEventListener("click", (event) => {
  if (event.target === gradeModal) {
    gradeModal.classList.add("hidden");
  }
});

gradeWeightInputs.forEach((input) => {
  input.addEventListener("input", () => {
    updateGradeWeightPreview();
  });
});

buildTrackers();
renderWeekRange();
loadTrackerData();
renderOutreachEntries();
renderNiceThings();
renderGoals();
renderGrade();
setInterval(() => {
  updateExpiredDaySquares();
}, 60 * 1000);
