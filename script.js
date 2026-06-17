const weekRange = document.getElementById("week-range");
const lastWeekButton = document.getElementById("last-week-button");

const categoryRows = document.querySelectorAll("[data-category]");
const categoryNameButtons = document.querySelectorAll(
  "[data-open-category-settings]"
);

const goalsList = document.getElementById("goals-list");
const goalsModal = document.getElementById("goals-modal");
const openGoalsModalButton = document.getElementById("open-goals-modal");
const saveGoalsButton = document.getElementById("save-goals-button");
const goalInputs = document.querySelectorAll("[data-goal-input]");

const gradeModal = document.getElementById("grade-modal");
const openGradeModalButton = document.getElementById("open-grade-modal");
const saveGradeWeightsButton = document.getElementById(
  "save-grade-weights-button"
);
const gradeWeightInputs = document.querySelectorAll("[data-grade-weight]");
const gradePercentTotal = document.getElementById("grade-percent-total");
const weeklyGrade = document.getElementById("weekly-grade");
const weeklyScore = document.getElementById("weekly-score");

const categoryModal = document.getElementById("category-modal");
const categoryNameInput = document.getElementById("category-name-input");
const categoryTypeSelect = document.getElementById("category-type-select");
const categoryBoxCountRow = document.getElementById("category-box-count-row");
const categoryBoxCountInput = document.getElementById(
  "category-box-count-input"
);
const saveCategorySettingsButton = document.getElementById(
  "save-category-settings-button"
);

const categoryOrder = [
  "stretches",
  "workouts",
  "sketches",
  "applications",
  "outreach",
  "nice-things",
];

const defaultCategorySettings = {
  stretches: {
    label: "Stretches",
    type: "days",
    boxCount: 7,
  },
  workouts: {
    label: "Workouts",
    type: "days",
    boxCount: 7,
  },
  sketches: {
    label: "Sketches",
    type: "boxes",
    boxCount: 3,
  },
  applications: {
    label: "Applications",
    type: "boxes",
    boxCount: 15,
  },
  outreach: {
    label: "Outreach",
    type: "text",
    boxCount: 1,
  },
  "nice-things": {
    label: "Nice Things",
    type: "text",
    boxCount: 1,
  },
};

const defaultGoals = {
  stretches: 6,
  workouts: 3,
  sketches: 2,
  applications: 10,
  outreach: 3,
  "nice-things": 5,
};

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
let activeCategoryForModal = null;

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

function loadCategorySettings() {
  const savedSettings = JSON.parse(
    localStorage.getItem("nice-log-category-settings") || "{}"
  );

  return categoryOrder.reduce((settings, categoryName) => {
    settings[categoryName] = {
      ...defaultCategorySettings[categoryName],
      ...(savedSettings[categoryName] || {}),
    };

    return settings;
  }, {});
}

function saveCategorySettings(settings) {
  localStorage.setItem(
    "nice-log-category-settings",
    JSON.stringify(settings)
  );
}

function getCategorySetting(categoryName) {
  return loadCategorySettings()[categoryName];
}

function getCategoryLabel(categoryName) {
  return getCategorySetting(categoryName).label;
}

function getCategoryType(categoryName) {
  return getCategorySetting(categoryName).type;
}

function loadGoalSettings() {
  const savedGoals = JSON.parse(localStorage.getItem("nice-log-goals") || "{}");

  return {
    ...defaultGoals,
    ...savedGoals,
  };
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

function getActiveTrackerCount(trackerName) {
  const container = document.querySelector(`[data-tracker="${trackerName}"]`);

  if (!container) {
    return 0;
  }

  return [...container.children].filter((square) =>
    square.classList.contains("active")
  ).length;
}

function getCompletionCount(categoryName) {
  if (getCategoryType(categoryName) === "text") {
    return loadEntries(categoryName).length;
  }

  return getActiveTrackerCount(categoryName);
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
  return categoryOrder.reduce((total, categoryName) => {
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

function updateGoalAndGradeModalLabels() {
  goalInputs.forEach((input) => {
    const label = input.closest("label").querySelector("span");
    label.textContent = getCategoryLabel(input.dataset.goalInput);
  });

  gradeWeightInputs.forEach((input) => {
    const label = input.closest("label").querySelector("span");
    label.textContent = getCategoryLabel(input.dataset.gradeWeight);
  });
}

function populateGradeWeightInputs() {
  const weights = loadGradeWeights();

  gradeWeightInputs.forEach((input) => {
    input.value = weights[input.dataset.gradeWeight];
  });

  updateGoalAndGradeModalLabels();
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

  categoryOrder.forEach((categoryName) => {
    const label = getCategoryLabel(categoryName);
    const goal = Number(goals[categoryName]) || 0;
    const completed = getCompletionCount(categoryName);

    const progress =
      goal === 0 ? 0 : Math.min((completed / goal) * 100, 100);

    const row = document.createElement("div");
    row.className = "goal-row";

    const labelElement = document.createElement("span");
    labelElement.className = "goal-label";
    labelElement.textContent = label;

    const box = document.createElement("div");
    box.className = "goal-box";
    box.style.setProperty("--goal-progress", `${progress}%`);
    box.setAttribute(
      "aria-label",
      `${label}: ${completed} of ${goal} completed`
    );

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

  updateGoalAndGradeModalLabels();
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
  renderGrade();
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

function saveTrackerData(trackerName) {
  const container = document.querySelector(`[data-tracker="${trackerName}"]`);

  if (!container) {
    return;
  }

  const activeIndexes = [...container.children]
    .map((square, index) =>
      square.classList.contains("active") ? index : null
    )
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
  document.querySelectorAll("[data-tracker]").forEach((container) => {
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

function getEntryText(entry) {
  if (typeof entry === "string") {
    return entry;
  }

  return entry.text || "";
}

function createTextEntryArea(categoryName) {
  const area = document.createElement("div");
  area.className = "entry-area";

  const entryList = document.createElement("div");
  entryList.className = "stacked-entry-list";

  loadEntries(categoryName).forEach((entry) => {
    const card = document.createElement("div");
    card.className = "nice-thing-card";
    card.textContent = getEntryText(entry);
    entryList.appendChild(card);
  });

  const wrapper = document.createElement("div");
  wrapper.className = "add-entry-wrapper";

  const addButton = document.createElement("button");
  addButton.className = "add-button";
  addButton.type = "button";
  addButton.setAttribute("aria-label", `Add ${getCategoryLabel(categoryName)}`);
  addButton.textContent = "+";

  const input = document.createElement("textarea");
  input.className = "sentence-input hidden";
  input.rows = 3;
  input.placeholder = `Add ${getCategoryLabel(categoryName).toLowerCase()}`;

  addButton.addEventListener("click", () => {
    input.classList.remove("hidden");
    input.focus();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      addTextEntry(categoryName, input.value);
      input.value = "";
    }
  });

  wrapper.append(addButton, input);
  area.append(entryList, wrapper);

  return area;
}

function addTextEntry(categoryName, textValue) {
  const text = textValue.trim();

  if (!text) {
    return;
  }

  const entry = {
    text,
    createdAt: new Date().toISOString(),
    displayDate: formatFullDate(new Date()),
    category: categoryName,
    categoryLabel: getCategoryLabel(categoryName),
  };

  const weeklyEntries = loadEntries(categoryName);
  weeklyEntries.push(entry);
  saveEntries(categoryName, weeklyEntries);

  if (categoryName === "nice-things") {
    const allNiceThings = JSON.parse(
      localStorage.getItem("nice-log-all-nice-things") || "[]"
    );

    allNiceThings.push(entry);
    localStorage.setItem(
      "nice-log-all-nice-things",
      JSON.stringify(allNiceThings)
    );
  }

  renderCategoryRows();
}

function createDayGrid(categoryName) {
  const grid = document.createElement("div");
  grid.className = "day-grid";
  grid.dataset.tracker = categoryName;

  dayLabels.forEach((label, index) => {
    grid.appendChild(createTrackerSquare(categoryName, index, label));
  });

  return grid;
}

function createBoxGrid(categoryName, boxCount) {
  const grid = document.createElement("div");
  grid.className = "square-grid custom-box-grid";
  grid.dataset.tracker = categoryName;
  grid.dataset.count = String(boxCount);

  const columns = Math.min(Math.max(boxCount, 1), 10);
  grid.style.gridTemplateColumns = `repeat(${columns}, 34px)`;

  for (let index = 0; index < boxCount; index += 1) {
    grid.appendChild(createTrackerSquare(categoryName, index));
  }

  return grid;
}

function renderCategoryRows() {
  const settings = loadCategorySettings();

  categoryRows.forEach((row) => {
    const categoryName = row.dataset.category;
    const categorySetting = settings[categoryName];
    const titleButton = row.querySelector(
      `[data-open-category-settings="${categoryName}"]`
    );
    const categoryControl = row.querySelector(
      `[data-category-control="${categoryName}"]`
    );

    titleButton.textContent = categorySetting.label;
    categoryControl.innerHTML = "";

    row.classList.toggle("stat-row-top", categorySetting.type === "text");

    if (categorySetting.type === "days") {
      categoryControl.appendChild(createDayGrid(categoryName));
    }

    if (categorySetting.type === "boxes") {
      categoryControl.appendChild(
        createBoxGrid(categoryName, Number(categorySetting.boxCount) || 1)
      );
    }

    if (categorySetting.type === "text") {
      categoryControl.appendChild(createTextEntryArea(categoryName));
    }
  });

  loadTrackerData();
  renderGoals();
  renderGrade();
}

function openCategoryModal(categoryName) {
  const settings = loadCategorySettings();
  const categorySetting = settings[categoryName];

  activeCategoryForModal = categoryName;

  categoryNameInput.value = categorySetting.label;
  categoryTypeSelect.value = categorySetting.type;
  categoryBoxCountInput.value = categorySetting.boxCount || 1;

  updateCategoryBoxCountVisibility();

  categoryModal.classList.remove("hidden");
  categoryNameInput.focus();
}

function updateCategoryBoxCountVisibility() {
  categoryBoxCountRow.classList.toggle(
    "hidden",
    categoryTypeSelect.value !== "boxes"
  );
}

function saveActiveCategorySettings() {
  if (!activeCategoryForModal) {
    return;
  }

  const settings = loadCategorySettings();
  const nameValue = categoryNameInput.value.trim();
  const typeValue = categoryTypeSelect.value;
  const boxCountValue = Math.max(1, Number(categoryBoxCountInput.value) || 1);

  settings[activeCategoryForModal] = {
    ...settings[activeCategoryForModal],
    label: nameValue || settings[activeCategoryForModal].label,
    type: typeValue,
    boxCount:
      typeValue === "days"
        ? 7
        : typeValue === "boxes"
          ? boxCountValue
          : settings[activeCategoryForModal].boxCount,
  };

  saveCategorySettings(settings);

  categoryModal.classList.add("hidden");
  activeCategoryForModal = null;

  updateGoalAndGradeModalLabels();
  renderCategoryRows();
}

categoryNameButtons.forEach((button) => {
  button.addEventListener("click", () => {
    openCategoryModal(button.dataset.openCategorySettings);
  });
});

categoryTypeSelect.addEventListener("change", () => {
  updateCategoryBoxCountVisibility();
});

saveCategorySettingsButton.addEventListener("click", () => {
  saveActiveCategorySettings();
});

categoryModal.addEventListener("click", (event) => {
  if (event.target === categoryModal) {
    categoryModal.classList.add("hidden");
  }
});

lastWeekButton.addEventListener("click", () => {
  currentWeekStart = new Date(
    currentWeekStart.getTime() - oneWeekInMilliseconds
  );

  renderWeekRange();
  renderCategoryRows();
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

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    goalsModal.classList.add("hidden");
    gradeModal.classList.add("hidden");
    categoryModal.classList.add("hidden");
  }
});

renderWeekRange();
renderCategoryRows();
updateGoalAndGradeModalLabels();

setInterval(() => {
  updateExpiredDaySquares();
}, 60 * 1000);