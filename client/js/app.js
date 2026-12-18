(() => {
  const state = {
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
  };

  const $ = (id) => document.getElementById(id);
  const modeNames = { focus: "專注時間", short: "短暫休息", long: "長休息" };
  const modeColors = { focus: "#ff6b72", short: "#3fc59a", long: "#6d83ef" };
  const circumference = 2 * Math.PI * 82;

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

  function switchTab(tab) {
    state.tab = tab;
    document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
    $(`view-${tab}`).classList.add("active");
    document.querySelectorAll(".tab").forEach((button) => {
      button.classList.toggle("active", button.dataset.tab === tab);
    });
    if (tab === "tasks") renderTasks();
  }

  function setMode(mode) {
    if (state.running) toggleTimer();
    state.mode = mode;
    state.total = state.durations[mode] * 60;
    state.seconds = state.total;
    document.querySelectorAll(".mode").forEach((button) => {
      const active = button.dataset.mode === mode;
      button.classList.toggle("active", active);
      button.style.background = active
        ? (mode === "focus" ? "#d13d45" : mode === "short" ? "#20a98b" : "#5262a8")
        : "";
    });
    $("ring-progress").style.stroke = modeColors[mode];
    $("timer-status").style.color = modeColors[mode];
    $("timer-toggle").style.background = "#5269b0";
    updateTimer();
  }

  function toggleTimer() {
    state.running = !state.running;
    $("timer-toggle-text").textContent = state.running ? "暫停" : "開始";
    const icon = $("timer-toggle-icon");
    icon.classList.toggle("is-pause", state.running);
    icon.classList.toggle("is-play", !state.running);
    const focusIcon = $("focus-toggle-icon");
    focusIcon.classList.toggle("is-pause", state.running);
    focusIcon.classList.toggle("is-play", !state.running);
    $("focus-toggle").classList.toggle("is-running", state.running);
    if (state.running) {
      state.interval = setInterval(() => {
        if (state.seconds > 0) {
          state.seconds--;
          updateTimer();
        } else {
          completeTimer();
        }
      }, 1000);
    } else {
      clearInterval(state.interval);
    }
  }

  function resetTimer() {
    if (state.running) toggleTimer();
    state.seconds = state.durations[state.mode] * 60;
    state.total = state.seconds;
    updateTimer();
  }

  function completeTimer() {
    toggleTimer();
    if (state.mode === "focus") {
      state.completedPomodoros++;
      showToast("專注時段完成！");
      setMode("short");
    } else {
      showToast("休息結束！準備開始專注囉。");
      setMode("focus");
    }
    renderTarget();
  }

  function updateTimer() {
    const minutes = String(Math.floor(state.seconds / 60)).padStart(2, "0");
    const seconds = String(state.seconds % 60).padStart(2, "0");
    const text = `${minutes}:${seconds}`;
    $("timer-display").textContent = text;
    $("focus-timer").textContent = text;
    $("timer-status").textContent = modeNames[state.mode];
    document.title = `${text} ${modeNames[state.mode]} | StudyFlow`;
    const progress = state.total ? state.seconds / state.total : 0;
    $("ring-progress").style.strokeDasharray = String(circumference);
    $("ring-progress").style.strokeDashoffset = String(circumference * (1 - progress));
  }

  function loadDurations() {
    try {
      const saved = JSON.parse(localStorage.getItem("studyflow_timer_durations_v1"));
      if (saved) {
        for (const mode of ["focus", "short", "long"]) {
          if (Number.isInteger(saved[mode]) && saved[mode] > 0) state.durations[mode] = saved[mode];
        }
      }
    } catch (_) {}
    for (const mode of ["focus", "short", "long"]) {
      $(`duration-${mode}`).value = state.durations[mode];
      document.querySelector(`[data-duration="${mode}"]`).textContent = state.durations[mode];
    }
    state.total = state.durations.focus * 60;
    state.seconds = state.total;
  }

  function saveDuration(mode) {
    const input = $(`duration-${mode}`);
    const max = mode === "focus" ? 120 : 60;
    const value = Number(input.value);
    if (!Number.isInteger(value) || value < 1 || value > max) {
      input.value = state.durations[mode];
      showToast(`請輸入 1 到 ${max} 的整數分鐘`);
      return;
    }
    state.durations[mode] = value;
    document.querySelector(`[data-duration="${mode}"]`).textContent = value;
    localStorage.setItem("studyflow_timer_durations_v1", JSON.stringify(state.durations));
    if (state.mode === mode) {
      if (state.running) toggleTimer();
      state.total = value * 60;
      state.seconds = state.total;
      updateTimer();
    }
  }

  function renderTasks() {
    const category = $("category-filter").value;
    const completion = $("completion-filter").value;
    const tasks = state.tasks.filter((task) =>
      (category === "all" || task.category === category) &&
      (completion === "all" ||
        (completion === "completed" ? task.completed : !task.completed))
    );
    const container = $("tasks-list");
    if (!tasks.length) {
      container.innerHTML = `<div class="task-empty panel">尚無任務，按右上角新增。</div>`;
      return;
    }
    container.innerHTML = tasks.map((task) => `
      <article class="task-row ${task.completed ? "completed" : ""}">
        <div class="task-main">
          <h3 class="task-title">${task.completed ? "✓ " : ""}${escapeHtml(task.title)}</h3>
          <span class="task-meta">預估番茄：${task.estimatedPomodoros || 1} 🍅</span>
          <span class="task-category">${task.category === "Study" ? "課業學習" : task.category === "Work" ? "工作專案" : "個人生活"}</span>
          ${task.subtasks?.length ? `
            <div class="subtasks">
              <div class="subtasks-count">子任務 ${task.subtasks.filter((item) => item.completed).length}/${task.subtasks.length}</div>
              ${task.subtasks.map((subtask) => `
                <button type="button" class="subtask-row ${subtask.completed ? "done" : ""}" data-action="subtask" data-id="${task.id}" data-subtask-id="${subtask.id}">
                  <span class="subtask-check">${subtask.completed ? "●" : "○"}</span>
                  <span>${escapeHtml(subtask.title)}</span>
                </button>
              `).join("")}
            </div>
          ` : ""}
        </div>
        <div class="task-actions">
          ${task.completed
            ? `<button type="button" data-action="completion" data-id="${task.id}" data-value="false">重新開啟</button>`
            : `<button type="button" data-action="completion" data-id="${task.id}" data-value="true">完成</button>
               <button type="button" data-action="focus" data-id="${task.id}">專注</button>`}
          <button type="button" data-action="edit" data-id="${task.id}">編輯</button>
          <button type="button" data-action="delete" data-id="${task.id}">刪除</button>
        </div>
      </article>
    `).join("");
  }

  function renderTarget() {
    const task = state.tasks.find((item) => item.id === state.activeTaskId);
    if (task) {
      $("active-task").innerHTML = `<h3>${escapeHtml(task.title)}</h3>`;
      $("focus-task").textContent = task.title;
      $("target-pomodoros").textContent = task.estimatedPomodoros || 1;
    } else {
      $("active-task").innerHTML = "<p>尚未選擇進行中的任務。</p>";
      $("focus-task").textContent = "尚未選擇進行中的任務";
      $("target-pomodoros").textContent = "0";
    }
    $("completed-pomodoros").textContent = state.completedPomodoros;
  }

  function openModal(task = null) {
    $("task-id").value = task?.id || "";
    $("modal-title").textContent = task ? "編輯任務" : "新增任務";
    $("task-title").value = task?.title || "";
    $("task-category").value = task?.category || "Study";
    $("task-pomodoros").value = task?.estimatedPomodoros || 1;
    state.tempSubtasks = task?.subtasks ? task.subtasks.map((item) => ({ ...item })) : [];
    renderSubtasks();
    $("task-modal").classList.remove("hidden");
  }

  function closeModal() {
    $("task-modal").classList.add("hidden");
  }

  function renderSubtasks() {
    $("subtask-list").innerHTML = state.tempSubtasks.length
      ? state.tempSubtasks.map((subtask, index) =>
        `<div class="subtask-item"><span>${index + 1}. ${escapeHtml(subtask.title)}</span><button type="button" data-remove-subtask="${index}">×</button></div>`
      ).join("")
      : "<span class='task-meta'>尚未新增子任務</span>";
  }

  async function saveTask(event) {
    event.preventDefault();
    const taskId = $("task-id").value;
    const payload = {
      title: $("task-title").value.trim(),
      category: $("task-category").value,
      estimated_pomodoros: Number($("task-pomodoros").value) || 1,
      subtasks: state.tempSubtasks.map((item) => ({
        id: item.id || null,
        title: item.title,
        completed: Boolean(item.completed)
      })),
      completed: taskId ? Boolean(state.tasks.find((task) => task.id === taskId)?.completed) : false
    };
    if (!payload.title) return;
    try {
      const response = await apiFetch(taskId ? `tasks/${encodeURIComponent(taskId)}` : "tasks", {
        method: taskId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await readJson(response);
      if (taskId) {
        const index = state.tasks.findIndex((task) => task.id === taskId);
        if (index >= 0) state.tasks[index] = data.task;
      } else {
        state.tasks.unshift(data.task);
      }
      closeModal();
      renderTasks();
      renderTarget();
    } catch (error) {
      showToast(error.message);
    }
  }

  async function handleTaskAction(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const { action, id } = button.dataset;
    if (action === "subtask") {
      try {
        const response = await apiFetch(`tasks/${encodeURIComponent(id)}/subtasks/${encodeURIComponent(button.dataset.subtaskId)}`, {
          method: "PATCH"
        });
        const data = await readJson(response);
        const index = state.tasks.findIndex((task) => task.id === id);
        if (index >= 0) state.tasks[index] = data.task;
        renderTasks();
        renderTarget();
      } catch (error) {
        showToast(error.message);
      }
      return;
    }
    if (action === "focus") {
      state.activeTaskId = id;
      renderTarget();
      switchTab("timer");
      return;
    }
    if (action === "edit") {
      openModal(state.tasks.find((task) => task.id === id));
      return;
    }
    if (action === "delete") {
      const task = state.tasks.find((item) => item.id === id);
      if (!task || !confirm(`確定刪除任務「${task.title}」？`)) return;
      try {
        const response = await apiFetch(`tasks/${encodeURIComponent(id)}`, { method: "DELETE" });
        if (!response.ok) throw new Error("刪除失敗");
        state.tasks = state.tasks.filter((item) => item.id !== id);
        if (state.activeTaskId === id) state.activeTaskId = null;
        renderTasks();
        renderTarget();
      } catch (error) {
        showToast(error.message);
      }
      return;
    }
    if (action === "completion") {
      const completed = button.dataset.value === "true";
      try {
        const response = await apiFetch(`tasks/${encodeURIComponent(id)}/completion`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ completed })
        });
        const data = await readJson(response);
        const index = state.tasks.findIndex((task) => task.id === id);
        if (index >= 0) state.tasks[index] = data.task;
        if (completed && state.activeTaskId === id) state.activeTaskId = null;
        renderTasks();
        renderTarget();
      } catch (error) {
        showToast(error.message);
      }
    }
  }

  async function initializeAuth() {
    const overlay = $("auth-overlay");
    if (window.location.protocol === "file:") {
      overlay.classList.remove("hidden");
      $("auth-message").textContent =
        "請透過伺服器開啟：http://localhost:8000；不要直接開啟 HTML 檔案。";
      $("auth-retry").classList.add("hidden");
      return;
    }
    try {
      const configResponse = await apiFetch("auth/config");
      const config = await readJson(configResponse);
      const sessionResponse = await apiFetch("auth/me");
      if (sessionResponse.ok) {
        const session = await sessionResponse.json();
        await loadTasks();
        $("user-name").textContent = session.user.name || session.user.email;
        overlay.classList.add("hidden");
        return;
      }
      if (!config.configured) {
        overlay.classList.remove("hidden");
        $("auth-message").textContent = "伺服器尚未設定 GOOGLE_CLIENT_ID";
        $("auth-retry").classList.remove("hidden");
        return;
      }
      overlay.classList.remove("hidden");
      $("auth-message").textContent = "正在載入 Google 登入…";
      await loadGoogleAuth(config.client_id);
      $("auth-message").textContent = "請使用 Google 帳戶登入以繼續。";
    } catch (error) {
      overlay.classList.remove("hidden");
      $("auth-message").textContent = error.message || "無法確認登入狀態";
      $("auth-retry").classList.remove("hidden");
    }
  }

  async function loadGoogleAuth(clientId) {
    await new Promise((resolve, reject) => {
      if (window.google?.accounts?.id) return resolve();
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.onload = resolve;
      script.onerror = () => reject(new Error("無法載入 Google 登入服務，請檢查網路後重試。"));
      document.head.appendChild(script);
    });
    google.accounts.id.initialize({
      client_id: clientId,
      callback: async (credentialResponse) => {
        try {
          const response = await apiFetch("auth/google", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: credentialResponse.credential })
          });
          const data = await readJson(response);
          await loadTasks();
          $("user-name").textContent = data.user.name || data.user.email;
          $("auth-overlay").classList.add("hidden");
        } catch (error) {
          $("auth-message").textContent = error.message;
          $("auth-retry").classList.remove("hidden");
        }
      }
    });
    google.accounts.id.renderButton($("google-button"), {
      type: "standard", theme: "outline", size: "large", shape: "rectangular", width: 280
    });
  }

  async function loadTasks() {
    const response = await apiFetch("tasks");
    const data = await readJson(response);
    state.tasks = data.tasks || [];
    renderTasks();
    renderTarget();
  }

  async function logout() {
    await apiFetch("auth/logout", { method: "POST" });
    state.tasks = [];
    state.activeTaskId = null;
    renderTasks();
    renderTarget();
    $("user-name").textContent = "";
    $("auth-overlay").classList.remove("hidden");
  }

  document.querySelectorAll("[data-tab]").forEach((button) => {
    button.addEventListener("click", () => switchTab(button.dataset.tab));
  });
  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => setMode(button.dataset.mode));
  });
  ["focus", "short", "long"].forEach((mode) => {
    $(`duration-${mode}`).addEventListener("change", () => saveDuration(mode));
  });

  $("timer-toggle").addEventListener("click", toggleTimer);
  $("timer-reset").addEventListener("click", resetTimer);
  $("timer-skip").addEventListener("click", () => setMode(state.mode === "focus" ? "short" : "focus"));
  $("focus-button").addEventListener("click", () => $("focus-overlay").classList.remove("hidden"));
  $("exit-focus").addEventListener("click", () => $("focus-overlay").classList.add("hidden"));
  $("focus-toggle").addEventListener("click", toggleTimer);
  $("focus-reset").addEventListener("click", resetTimer);
  $("choose-task").addEventListener("click", () => switchTab("tasks"));
  $("add-task").addEventListener("click", () => openModal());
  $("close-modal").addEventListener("click", closeModal);
  $("cancel-task").addEventListener("click", closeModal);
  $("task-form").addEventListener("submit", saveTask);
  $("category-filter").addEventListener("change", renderTasks);
  $("completion-filter").addEventListener("change", renderTasks);
  $("tasks-list").addEventListener("click", handleTaskAction);
  $("logout-button").addEventListener("click", logout);
  $("auth-retry").addEventListener("click", initializeAuth);
  $("add-subtask").addEventListener("click", () => {
    const input = $("subtask-title");
    const title = input.value.trim();
    if (!title) return;
    state.tempSubtasks.push({ title, completed: false });
    input.value = "";
    renderSubtasks();
  });
  $("subtask-title").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      $("add-subtask").click();
    }
  });
  $("subtask-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-subtask]");
    if (!button) return;
    state.tempSubtasks.splice(Number(button.dataset.removeSubtask), 1);
    renderSubtasks();
  });
  $("notification-button").addEventListener("click", () => {
    if (!("Notification" in window)) return showToast("此瀏覽器不支援桌面通知");
    Notification.requestPermission().then(() => showToast("通知設定已更新"));
  });
  $("task-modal").addEventListener("click", (event) => {
    if (event.target === $("task-modal")) closeModal();
  });

  loadDurations();
  setMode("focus");
  renderTarget();
  initializeAuth();
})();
