const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const dueDateInput = document.getElementById("due-date");
const taskList = document.getElementById("task-list");
const statusMessage = document.getElementById("status-message");
const progressSummary = document.getElementById("progress-summary");
const progressPercent = document.getElementById("progress-percent");
const progressTrack = document.getElementById("progress-track");
const progressFill = document.getElementById("progress-fill");
const taskCount = document.getElementById("task-count");
const emptyState = document.getElementById("empty-state");
const clearCompletedButton = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter-button");

let activeFilter = "all";

function showMessage(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
}

function formatDueDate(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(year, month - 1, day));
}

function createTask(event) {
  event.preventDefault();
  const taskTitle = taskInput.value.trim();

  if (!taskTitle) {
    showMessage("Please enter a task before clicking Add Task.", "warning");
    taskInput.focus();
    return;
  }

  const taskItem = document.createElement("li");
  taskItem.className = "task-item";
  taskItem.setAttribute("tabindex", "0");
  taskItem.setAttribute("role", "button");
  taskItem.setAttribute("aria-pressed", "false");

  const taskInfo = document.createElement("div");
  taskInfo.className = "task-info";

  const checkbox = document.createElement("span");
  checkbox.className = "checkbox";
  checkbox.setAttribute("aria-hidden", "true");

  const taskCopy = document.createElement("div");
  taskCopy.className = "task-copy";

  const title = document.createElement("span");
  title.className = "task-title";
  title.textContent = taskTitle;
  taskCopy.append(title);

  if (dueDateInput.value) {
    const dueDate = document.createElement("time");
    dueDate.className = "task-due-date";
    dueDate.dateTime = dueDateInput.value;
    dueDate.textContent = `Due ${formatDueDate(dueDateInput.value)}`;
    taskCopy.append(dueDate);
  }

  const badge = document.createElement("span");
  badge.className = "badge badge-pending";
  badge.textContent = "Pending";

  taskInfo.append(checkbox, taskCopy);
  taskItem.append(taskInfo, badge);
  taskList.append(taskItem);

  taskForm.reset();
  showMessage("Task added successfully.", "success");
  applyFilter();
  updateProgress();
}

function setCompleted(taskItem, isCompleted) {
  taskItem.classList.toggle("completed", isCompleted);
  const checkbox = taskItem.querySelector(".checkbox");
  const badge = taskItem.querySelector(".badge");

  checkbox.classList.toggle("checked", isCompleted);
  checkbox.textContent = isCompleted ? "\u2713" : "";
  badge.classList.toggle("badge-completed", isCompleted);
  badge.classList.toggle("badge-pending", !isCompleted);
  badge.textContent = isCompleted ? "Completed" : "Pending";
  taskItem.setAttribute("aria-pressed", String(isCompleted));

  applyFilter();
  updateProgress();
}

function applyFilter() {
  const tasks = taskList.querySelectorAll(".task-item");
  let visibleCount = 0;

  tasks.forEach((taskItem) => {
    const matchesFilter = activeFilter === "all"
      || (activeFilter === "completed" && taskItem.classList.contains("completed"))
      || (activeFilter === "pending" && !taskItem.classList.contains("completed"));
    taskItem.hidden = !matchesFilter;
    if (matchesFilter) {
      visibleCount += 1;
    }
  });

  emptyState.hidden = visibleCount > 0;
}

function updateProgress() {
  const tasks = taskList.querySelectorAll(".task-item");
  const total = tasks.length;
  const completed = taskList.querySelectorAll(".task-item.completed").length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  progressPercent.textContent = `${percentage}%`;
  progressSummary.textContent = `${completed} of ${total} tasks complete`;
  progressTrack.setAttribute("aria-valuenow", String(percentage));
  progressFill.style.width = `${percentage}%`;
  taskCount.textContent = `${total} ${total === 1 ? "task" : "tasks"}`;
}

taskForm.addEventListener("submit", createTask);

taskList.addEventListener("click", (event) => {
  const taskItem = event.target.closest(".task-item");
  if (taskItem && taskList.contains(taskItem)) {
    setCompleted(taskItem, !taskItem.classList.contains("completed"));
  }
});

taskList.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    const taskItem = event.target.closest(".task-item");
    if (taskItem && taskList.contains(taskItem)) {
      event.preventDefault();
      setCompleted(taskItem, !taskItem.classList.contains("completed"));
    }
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    applyFilter();
  });
});

clearCompletedButton.addEventListener("click", () => {
  taskList.querySelectorAll(".task-item.completed").forEach((taskItem) => taskItem.remove());
  applyFilter();
  updateProgress();
});

updateProgress();
applyFilter();
