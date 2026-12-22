const modeNames = { focus: "專注時間", short: "短暫休息", long: "長休息" };
const modeColors = { focus: "#ff6b72", short: "#3fc59a", long: "#6d83ef" };
const circumference = 2 * Math.PI * 82;

// 點擊專注／短休／長休模式／點擊計時器跳過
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

// 點擊計時器開始／暫停／沉浸畫面的開始／暫停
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
    state.interval = setInterval(() => { // 計時器開始後每秒執行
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

// 點擊計時器重置／沉浸畫面的重置
function resetTimer() {
  if (state.running) toggleTimer();
  state.seconds = state.durations[state.mode] * 60;
  state.total = state.seconds;
  updateTimer();
}

// 計時完成或休息結束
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

// 修改專注、短休或長休時長輸入框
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
