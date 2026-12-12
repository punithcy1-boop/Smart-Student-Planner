
// StudyFlow - Main JavaScript

const pages = document.querySelectorAll(".page");
const navLinks = document.querySelectorAll(".nav");

// Update date
function updateDate() {
  document.getElementById("today").textContent =
    new Date().toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
}

// Navigate between pages
function showPage() {
  const pageId = location.hash.substring(1) || "dashboard";

  const validPage = document.getElementById(pageId);
  const selectedPage = validPage && validPage.classList.contains("page")
    ? pageId
    : "dashboard";

  pages.forEach(page => {
    page.hidden = page.id !== selectedPage;
  });

  navLinks.forEach(link => {
    link.classList.toggle(
      "active",
      link.getAttribute("href") === "#" + selectedPage
    );
  });

  const titles = {
    dashboard: "Dashboard",
    classes: "My Classes",
    assignments: "Assignments",
    planner: "Study Planner",
    settings: "Settings"
  };

  document.getElementById("pageTitle").textContent =
    titles[selectedPage];
}

window.addEventListener("hashchange", showPage);

// Load saved tasks
let tasks = JSON.parse(
  localStorage.getItem("studyflowTasks") || "[]"
);

// Save tasks
function saveTasks() {
  localStorage.setItem(
    "studyflowTasks",
    JSON.stringify(tasks)
  );
}

// Display tasks
function displayTasks() {
  const taskContainer = document.getElementById("tasks");
  taskContainer.innerHTML = "";

  tasks.forEach((task, index) => {
    const row = document.createElement("div");
    row.className = "task-row";

    const label = document.createElement("label");
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.checked = task.completed;

    checkbox.addEventListener("change", () => {
      tasks[index].completed = checkbox.checked;
      saveTasks();
      displayTasks();
    });

    const text = document.createElement("span");
    text.textContent = task.name;

    if (task.completed) {
      text.style.textDecoration = "line-through";
    }

    label.appendChild(checkbox);
    label.appendChild(text);

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      tasks.splice(index, 1);
      saveTasks();
      displayTasks();
    });

    row.appendChild(label);
    row.appendChild(deleteButton);
    taskContainer.appendChild(row);
  });

  updateTaskCount();
}

// Add new task
function addTask() {
  const input = document.getElementById("newTask");
  const name = input.value.trim();

  if (!name) {
    alert("Please enter an assignment!");
    return;
  }

  tasks.push({
    name: name,
    completed: false
  });

  input.value = "";
  saveTasks();
  displayTasks();
}

// Update dashboard numbers
function updateTaskCount() {
  const pending = tasks.filter(task => !task.completed).length;
  const completed = tasks.filter(task => task.completed).length;

  document.getElementById("taskCount").textContent = pending;
  document.getElementById("completedCount").textContent = completed;
}

// Add button
document.getElementById("addButton").addEventListener(
  "click",
  addTask
);

// Enter key also adds a task
document.getElementById("newTask").addEventListener(
  "keydown",
  event => {
    if (event.key === "Enter") {
      addTask();
    }
  }
);

// Dark mode
const darkMode = document.getElementById("darkMode");

const darkStyles = document.createElement("style");
darkStyles.textContent = `
  body.dark {
    background: #111827;
    color: #f9fafb;
  }
  body.dark .main {
    background: #111827;
  }
  body.dark .card,
  body.dark .panel {
    background: #1f2937;
    color: #f9fafb;
  }
  body.dark .card span,
  body.dark .card small,
  body.dark .subtitle,
  body.dark .date,
  body.dark .progress p {
    color: #cbd5e1;
  }
`;
document.head.appendChild(darkStyles);

darkMode.checked = localStorage.getItem("studyflowDark") === "true";

function applyDarkMode() {
  document.body.classList.toggle("dark", darkMode.checked);
  localStorage.setItem("studyflowDark", darkMode.checked);
}

darkMode.addEventListener("change", applyDarkMode);

// Start website
updateDate();
showPage();
displayTasks();
applyDarkMode();
