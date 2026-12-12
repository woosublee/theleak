// 화면이 그려지기 전에 밝기를 정해야 깜빡이지 않으므로 head에서 먼저 불러온다.
(function () {
  const KEY = "leak.theme", root = document.documentElement, system = matchMedia("(prefers-color-scheme: dark)");
  const deviceTheme = () => (system.matches ? "dark" : "light");
  let chosen = null;
  try { const v = localStorage.getItem(KEY); if (v === "dark" || v === "light") chosen = v; } catch {}

  function apply() {
    root.dataset.theme = chosen || deviceTheme();
    document.getElementById("theme")?.setAttribute("aria-pressed", root.dataset.theme === "dark");
  }
  function toggle() {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    // 기기 설정과 같아지면 저장값을 지워 다시 기기 설정을 따라가게 한다.
    chosen = next === deviceTheme() ? null : next;
    try { chosen ? localStorage.setItem(KEY, chosen) : localStorage.removeItem(KEY); } catch {}
    apply();
  }
  // 목록이 채워지기 전에 아래 구역이 위로 올라와 보이지 않게, 다 그릴 때까지 본문을 가린다.
  root.classList.add("loading");
  apply();
  system.addEventListener("change", apply);
  document.addEventListener("DOMContentLoaded", () => { root.classList.remove("loading"); apply(); document.getElementById("theme").addEventListener("click", toggle); });
})();
