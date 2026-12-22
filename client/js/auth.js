async function initializeAuth() { // 頁面載入初始化／登入失敗重新嘗試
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

async function loadGoogleAuth(clientId) { // 載入 Google 登入按鈕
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
    callback: async (credentialResponse) => { // Google 登入成功回傳 credential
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

// 點擊登出
async function logout() {
  await apiFetch("auth/logout", { method: "POST" });
  state.tasks = [];
  state.activeTaskId = null;
  renderTasks();
  renderTarget();
  $("user-name").textContent = "";
  $("auth-overlay").classList.remove("hidden");
}
