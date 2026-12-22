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

// 更新目前目標任務區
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

// 點擊「新增任務」或任務清單中的「編輯」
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

// 關閉 modal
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

// 提交任務表單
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

// 任務清單事件委派／點擊任務清單中的操作按鈕
async function handleTaskAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "subtask") { // 點擊子任務核取列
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
  if (action === "focus") { // 點擊任務清單中的「專注」
    state.activeTaskId = id;
    renderTarget();
    switchTab("timer");
    return;
  }
  if (action === "edit") { // 點擊任務清單中的「編輯」
    openModal(state.tasks.find((task) => task.id === id));
    return;
  }
  if (action === "delete") { // 點擊任務清單中的「刪除」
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
  if (action === "completion") { // 點擊任務完成／重新開啟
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

async function loadTasks() {
  const response = await apiFetch("tasks");
  const data = await readJson(response);
  state.tasks = data.tasks || [];
  renderTasks();
  renderTarget();
}
