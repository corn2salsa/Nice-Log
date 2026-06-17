const niceLogList = document.getElementById("nice-log-list");
const niceLogCountNumber = document.getElementById("nice-log-count-number");

const niceThings = JSON.parse(
  localStorage.getItem("nice-log-all-nice-things") || "[]"
);

niceLogCountNumber.textContent = niceThings.length;

if (niceThings.length === 0) {
  const emptyState = document.createElement("p");
  emptyState.className = "empty-state";
  emptyState.textContent = "No nice things logged yet.";
  niceLogList.appendChild(emptyState);
} else {
  niceThings
    .slice()
    .reverse()
    .forEach((entry) => {
      const logEntry = document.createElement("article");
      logEntry.className = "nice-log-entry";

      const date = document.createElement("span");
      date.className = "nice-log-date";
      date.textContent = entry.displayDate || "";

      const text = document.createElement("p");
      text.textContent = typeof entry === "string" ? entry : entry.text;

      logEntry.append(date, text);
      niceLogList.appendChild(logEntry);
    });
}