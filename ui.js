/**
 * ui.js - UI 관련 함수들
 */

function mountFabWhenReady() {
  const tryMount = () => {
    if (!document.body) return false;
    if (document.querySelector(".swea-starter-fab")) return true;

    const fab = document.createElement("button");
    fab.className = "swea-starter-fab";
    fab.textContent = "이 문제 풀기! 🚀";
    fab.addEventListener("click", openLanguageModal);
    document.body.appendChild(fab);
    return true;
  };

  if (tryMount()) {
    return;
  }

  const observer = new MutationObserver(() => {
    if (tryMount()) {
      observer.disconnect();
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  setTimeout(() => observer.disconnect(), 10000);
}

function openLanguageModal() {
  const backdrop = document.createElement("div");
  backdrop.className = "swea-starter-backdrop";

  const modal = document.createElement("div");
  modal.className = "swea-starter-modal";
  modal.innerHTML = `
    <h3>언어 선택</h3>
    <div class="swea-starter-options">
      <label class="swea-starter-option">
        <span>Java</span>
        <input type="radio" name="starter-lang" value="java" checked />
      </label>
      <label class="swea-starter-option">
        <span>Python</span>
        <input type="radio" name="starter-lang" value="python" />
      </label>
      <label class="swea-starter-option disabled">
        <span>C++ (준비중)</span>
        <input type="radio" name="starter-lang" value="cpp" disabled />
      </label>
    </div>
    <div class="swea-starter-actions">
      <button type="button" data-action="close">취소</button>
      <button type="button" class="primary" data-action="generate">생성</button>
    </div>
  `;

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);

  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) {
      backdrop.remove();
    }
  });

  modal.querySelector("[data-action='close']").addEventListener("click", () => {
    backdrop.remove();
  });

  modal.querySelector("[data-action='generate']").addEventListener("click", async () => {
    try {
      const selectedLang =
        modal.querySelector("input[name='starter-lang']:checked")?.value || "java";
      await generateStarterFiles(selectedLang);
    } catch (error) {
      if (error && (error.name === "AbortError" || error.name === "NotAllowedError")) {
        return;
      }

      let friendly = "";
      if (error && (error.name === "SecurityError" || error.name === "NotAllowedError")) {
        friendly =
          "브라우저 권한 문제로 디렉터리에 접근할 수 없습니다. 사이트의 파일 액세스 권한을 확인해 주세요.";
      } else if (error && error.name === "NotFoundError") {
        friendly = "선택한 디렉터리를 찾을 수 없습니다. 다시 시도해 주세요.";
      }

      if (friendly) {
        alert(`[SWEA Starter] ${friendly}`);
      } else {
        const detail =
          (error && (error.stack || error.message)) || String(error || "알 수 없는 오류");
        alert(`[SWEA Starter] 예기치 않은 오류가 발생했습니다.\n${detail}`);
      }
      return;
    }
    backdrop.remove();
  });
}

