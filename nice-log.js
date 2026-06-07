const niceLogList = document.getElementById("nice-log-list");

function loadNiceLog() {
  const entries = JSON.parse(localStorage.getItem("nice-log-all-nice-things") || "[]");
  niceLogList.innerHTML = "";

  if (entries.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "No nice things have been logged yet.";
    niceLogList.appendChild(emptyState);
    return;
  }

  [...entries].reverse().forEach((entry) => {
    const card = document.createElement("article");
    card.className = "nice-log-entry";

    const date = document.createElement("span");
    date.className = "nice-log-date";
    date.textContent = entry.displayDate;

    const text = document.createElement("p");
    text.textContent = entry.text;

    card.append(date, text);
    niceLogList.appendChild(card);
  });
}

loadNiceLog();
