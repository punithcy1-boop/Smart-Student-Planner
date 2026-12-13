
// ========================================
// STUDYFLOW - MAIN JAVASCRIPT
// ========================================

// Google OAuth Client ID
const GOOGLE_CLIENT_ID =
  "551096956682-v23bu3ooj30cedcnqhr37gsu7nii146r.apps.googleusercontent.com";

// ========================================
// PAGE NAVIGATION
// ========================================

const pages = document.querySelectorAll(".page");
const navLinks = document.querySelectorAll(".nav");

function updateDate() {
  document.getElementById("today").textContent =
    new Date().toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
}

function showPage() {
  const pageId = location.hash.substring(1) || "dashboard";
  const validPage = document.getElementById(pageId);

  const selectedPage =
    validPage && validPage.classList.contains("page")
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

// ========================================
// ASSIGNMENTS
// ========================================

let tasks = JSON.parse(
  localStorage.getItem("studyflowTasks") || "[]"
);

function saveTasks() {
  localStorage.setItem(
    "studyflowTasks",
    JSON.stringify(tasks)
  );
}

function displayTasks() {
  const taskContainer = document.getElementById("tasks");

  if (!taskContainer) return;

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

function updateTaskCount() {
  const pending = tasks.filter(task => !task.completed).length;
  const completed = tasks.filter(task => task.completed).length;

  document.getElementById("taskCount").textContent = pending;
  document.getElementById("completedCount").textContent = completed;
}

document.getElementById("addButton")?.addEventListener(
  "click",
  addTask
);

document.getElementById("newTask")?.addEventListener(
  "keydown",
  event => {
    if (event.key === "Enter") {
      addTask();
    }
  }
);

// ========================================
// DARK MODE
// ========================================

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

  #userProfile {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  #userPicture {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
  }

  #userProfile[hidden],
  #googleSignInButton[hidden] {
    display: none;
  }
`;

document.head.appendChild(darkStyles);

if (darkMode) {
  darkMode.checked =
    localStorage.getItem("studyflowDark") === "true";

  function applyDarkMode() {
    document.body.classList.toggle("dark", darkMode.checked);

    localStorage.setItem(
      "studyflowDark",
      darkMode.checked
    );
  }

  darkMode.addEventListener("change", applyDarkMode);
  applyDarkMode();
}

// ========================================
// GOOGLE SIGN-IN
// ========================================

function handleGoogleSignIn(response) {
  if (!response || !response.credential) {
    alert("Google sign-in failed. Please try again.");
    return;
  }

  try {
    const payload = response.credential.split(".")[1];
    const base64 = payload
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const decoded = decodeURIComponent(
      atob(base64)
        .split("")
        .map(char =>
          "%" + char.charCodeAt(0).toString(16).padStart(2, "0")
        )
        .join("")
    );

    const user = JSON.parse(decoded);

    document.getElementById("userName").textContent =
      user.name || "Google User";

    const picture = document.getElementById("userPicture");

    if (user.picture) {
      picture.src = user.picture;
      picture.hidden = false;
    } else {
      picture.hidden = true;
    }

    document.getElementById("googleSignInButton").hidden = true;
    document.getElementById("userProfile").hidden = false;

  } catch (error) {
    console.error("Sign-in error:", error);
    alert("Unable to read Google profile.");
  }
}

function initializeGoogleSignIn() {
  const button = document.getElementById("googleSignInButton");

  if (!button) {
    console.error("Google sign-in container not found.");
    return;
  }

  if (
    !window.google ||
    !google.accounts ||
    !google.accounts.id
  ) {
    button.textContent =
      "Google Sign-In could not load. Refresh the page.";

    console.error("Google Identity Services unavailable.");
    return;
  }

  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: handleGoogleSignIn
  });

  button.innerHTML = "";
  button.hidden = false;

  google.accounts.id.renderButton(button, {
    type: "standard",
    theme: "outline",
    size: "large",
    shape: "pill",
    text: "signin_with"
  });
}

// ========================================
// SIGN OUT
// ========================================

document.getElementById("signOutButton")?.addEventListener(
  "click",
  () => {
    document.getElementById("userProfile").hidden = true;
    document.getElementById("googleSignInButton").hidden = false;

    if (window.google && google.accounts) {
      google.accounts.id.disableAutoSelect();
    }
  }
);

// ========================================
// START WEBSITE
// ========================================

updateDate();
showPage();
displayTasks();

if (document.readyState === "complete") {
  initializeGoogleSignIn();
} else {
  window.addEventListener("load", initializeGoogleSignIn, {
    once: true
  });
    }
