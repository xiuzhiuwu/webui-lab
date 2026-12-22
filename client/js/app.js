(() => {
  document.querySelectorAll("[data-tab]").forEach((button) => {
    button.addEventListener("click", () => switchTab(button.dataset.tab)); // 點擊品牌／頁籤
  });
  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => setMode(button.dataset.mode)); // 點擊專注／短休／長休模式
  });
  ["focus", "short", "long"].forEach((mode) => {
    $(`duration-${mode}`).addEventListener("change", () => saveDuration(mode)); // 修改專注、短休或長休時長輸入框
  });

  $("timer-toggle").addEventListener("click", toggleTimer); // 點擊計時器開始／暫停
  $("timer-reset").addEventListener("click", resetTimer); // 點擊計時器重置
  $("timer-skip").addEventListener("click", () => setMode(state.mode === "focus" ? "short" : "focus")); // 點擊計時器跳過
  $("focus-button").addEventListener("click", () => $("focus-overlay").classList.remove("hidden")); // 點擊進入專注模式
  $("exit-focus").addEventListener("click", () => $("focus-overlay").classList.add("hidden")); // 點擊退出專注模式
  $("focus-toggle").addEventListener("click", toggleTimer); // 點擊沉浸畫面的開始／暫停
  $("focus-reset").addEventListener("click", resetTimer); // 點擊沉浸畫面的重置
  $("choose-task").addEventListener("click", () => switchTab("tasks")); // 點擊「選擇任務」
  $("add-task").addEventListener("click", () => openModal()); // 點擊「新增任務」
  $("close-modal").addEventListener("click", closeModal); // 點擊 modal 關閉按鈕
  $("cancel-task").addEventListener("click", closeModal); // 點擊 modal 取消按鈕
  $("task-form").addEventListener("submit", saveTask); // 提交任務表單
  $("category-filter").addEventListener("change", renderTasks); // 修改任務分類篩選
  $("completion-filter").addEventListener("change", renderTasks); // 修改任務完成狀態篩選
  $("tasks-list").addEventListener("click", handleTaskAction); // 點擊任務清單中的操作按鈕
  $("logout-button").addEventListener("click", logout); // 點擊登出
  $("auth-retry").addEventListener("click", initializeAuth); // 點擊登入失敗的重新嘗試
  $("add-subtask").addEventListener("click", () => { // 點擊加入子任務
    const input = $("subtask-title"); 
    const title = input.value.trim();
    if (!title) return;
    state.tempSubtasks.push({ title, completed: false });
    input.value = "";
    renderSubtasks();
  });
  $("subtask-title").addEventListener("keydown", (event) => { // 在子任務輸入框按 Enter
    if (event.key === "Enter") {
      event.preventDefault();
      $("add-subtask").click();
    } 
  });
  $("subtask-list").addEventListener("click", (event) => { // 點擊暫存子任務的移除按鈕
    const button = event.target.closest("[data-remove-subtask]");
    if (!button) return;
    state.tempSubtasks.splice(Number(button.dataset.removeSubtask), 1);
    renderSubtasks();
  });
  $("notification-button").addEventListener("click", () => { // 點擊桌面通知按鈕
    if (!("Notification" in window)) return showToast("此瀏覽器不支援桌面通知");
    Notification.requestPermission().then(() => showToast("通知設定已更新"));
  }); 
  $("task-modal").addEventListener("click", (event) => { // 點擊 modal 背景
    if (event.target === $("task-modal")) closeModal(); 
  });

  loadDurations(); 
  setMode("focus"); // 頁面載入初始化設定計時模式
  renderTarget(); // 頁面載入初始化更新目前任務
  initializeAuth(); // 頁面載入初始化
})();
