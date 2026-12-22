window.StudyFlow = {
  state: {
    tab: "timer",
    mode: "focus",
    running: false,
    seconds: 25 * 60,
    total: 25 * 60,
    interval: null,
    durations: { focus: 25, short: 5, long: 15 },
    tasks: [],
    activeTaskId: null,
    completedPomodoros: 0,
    tempSubtasks: []
  }
};

const state = window.StudyFlow.state;
const $ = (id) => document.getElementById(id);

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}

function apiFetch(path, options) {
  const base = window.location.pathname.endsWith("/")
    ? window.location.pathname
    : `${window.location.pathname}/`;
  return fetch(`${window.location.origin}${base}api/${path}`, options);
}

async function readJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || "操作失敗");
  return data;
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.add("hidden"), 2600);
}

// 點擊品牌／頁籤
function switchTab(tab) {
  state.tab = tab;
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  $(`view-${tab}`).classList.add("active");
  document.querySelectorAll(".tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tab);
  });
  if (tab === "tasks") renderTasks();
}
