(function initSweaStarter() {
  const path = window.location.pathname;
  const isTargetPage =
    path.includes("/main/solvingProblem/solvingProblem.do") ||
    path.includes("/main/code/problem/problemDetail.do");
  if (!isTargetPage) {
    return;
  }

  if (window.__SWEA_STARTER_LOADED__) {
    return;
  }
  window.__SWEA_STARTER_LOADED__ = true;

  mountFabWhenReady();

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
      <p>현재 Java만 활성화되어 있습니다.</p>
      <div class="swea-starter-options">
        <label class="swea-starter-option">
          <span>Java</span>
          <input type="radio" name="starter-lang" value="java" checked />
        </label>
        <label class="swea-starter-option disabled">
          <span>Python (준비중)</span>
          <input type="radio" name="starter-lang" value="python" disabled />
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
        // 사용자가 디렉터리 선택을 취소한 경우(AbortError 등)는 조용히 무시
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

  async function generateStarterFiles(lang) {
    if (lang !== "java") {
      throw new Error("현재는 Java만 지원합니다.");
    }

    const problem = extractProblemInfo();
    const folderName = `p${problem.number}`;
    const picker = await window.showDirectoryPicker({ mode: "readwrite" });
    const problemDir = await picker.getDirectoryHandle(folderName, { create: true });
    const srcDir = await problemDir.getDirectoryHandle("src", { create: true });
    const mainDir = await srcDir.getDirectoryHandle("main", { create: true });
    const javaDir = await mainDir.getDirectoryHandle("java", { create: true });
    const resDir = await problemDir.getDirectoryHandle("res", { create: true });
    const sampleInput = await downloadSampleFile("in", problem.contestProbId);
    const sampleOutput = await downloadSampleFile("out", problem.contestProbId);

    await writeTextFile(javaDir, "Solution.java", buildSolutionTemplate(problem));
    await writeTextFile(javaDir, "TestHelper.java", buildTestHelperTemplate());
    await writeTextFile(problemDir, "README.md", buildReadme(problem, lang));
    if (sampleInput) {
      await writeTextFile(resDir, "input.txt", sampleInput);
    }
    if (sampleOutput) {
      await writeTextFile(resDir, "output.txt", sampleOutput);
    }

    alert(`[SWEA Starter] ${folderName} 생성 완료`);
  }

  async function writeTextFile(dirHandle, fileName, content) {
    const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(content);
    await writable.close();
  }

  function extractProblemInfo() {
    const titleNode = document.querySelector(".problem_title h3");
    const titleRaw = titleNode ? titleNode.textContent.trim() : document.title.trim();
    const number = extractProblemNumber(titleRaw);
    // 문제 번호와 그 뒤의 점/공백을 제거한 후, 대괄호로 감싼 부분과 그 뒤의 공백을 제거
    let title = titleRaw
      .replace(/^(\d{3,6})\.\s*/, "")           // "2477. " 제거
      .replace(/^\[[^\]]*]\s*/, "")             // "[모의 SW 역량테스트] " 제거
      .replace(/#\d+\s*/, "")                    // "#123 " 패턴 제거
      .replace(/\s+/g, " ")                      // 연속된 공백을 한 개로
      .trim();

    // 제목이 비어있으면 원본 사용
    if (!title && titleRaw) {
      title = titleRaw.replace(/^\d{3,6}\.\s*/, "").trim();
    }

    const limits = extractLimits();

    const description = extractDescription();
    const contestProbId =
      document.querySelector("#contestProbId")?.value ||
      document.querySelector('input[name="contestProbId"]')?.value ||
      new URLSearchParams(location.search).get("contestProbId") ||
      "";

    return {
      number,
      title,
      contestProbId,
      memoryLimit: limits.memoryLimit || "파싱 실패",
      timeLimit: limits.timeLimit || "파싱 실패",
      description: description || "파싱 실패"
    };
  }

  async function downloadSampleFile(downType, contestProbId) {
    if (!contestProbId) return "";
    const url = `/main/common/contestProb/contestProbDown.do?downType=${encodeURIComponent(downType)}&contestProbId=${encodeURIComponent(contestProbId)}`;
    try {
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) return "";
      return (await res.text()).replace(/\r\n/g, "\n");
    } catch (_) {
      return "";
    }
  }

  function extractProblemNumber(titleRaw) {
    const titleText = (titleRaw || "").replace(/\s+/g, " ").trim();
    const numberFromHash = (titleText.match(/#(\d{3,6})/) || [])[1];
    if (numberFromHash) return numberFromHash;

    const numberFromDot = (titleText.match(/^(\d{3,6})\./) || [])[1];
    if (numberFromDot) return numberFromDot;

    const titleNode = document.querySelector(".problem_title");
    const titleNodeText = titleNode ? titleNode.textContent.replace(/\s+/g, " ").trim() : "";
    const numberFromTitleNode = (titleNodeText.match(/^(\d{3,6})\./) || [])[1];
    if (numberFromTitleNode) return numberFromTitleNode;

    const ogTitle = document.querySelector('meta[property="og:title"]')?.content || "";
    const numberFromOg = (ogTitle.match(/(?:#|^)(\d{3,6})[.\s]/) || [])[1];
    if (numberFromOg) return numberFromOg;

    const bodyText = document.body?.innerText || "";
    const numberFromBody = (bodyText.match(/(?:^|\n)\s*(\d{3,6})\.\s*[^\n]+/) || [])[1];
    if (numberFromBody) return numberFromBody;

    return "0000";
  }

  function extractDescription() {
    const preferred = [
      "#collapseOne .box4",
      "#collapseOne .panel-body .box4",
      "#collapseOne .problem_view",
      "#collapseOne .problem_text",
      "#collapseOne .problem_description",
      "#collapseOne .txt",
      "#collapseOne"
    ];
    for (const selector of preferred) {
      const node = document.querySelector(selector);
      if (node) {
        const html = node.innerHTML?.trim();
        if (html && html.length > 50) {
          return html;
        }
      }
    }

    const fallback = document.querySelector(".problem_view, .problem_text, .problem_description, #problemText, .txt");
    if (fallback) {
      const html = fallback.innerHTML?.trim();
      if (html) return html;
    }

    return "";
  }

  function extractLimits() {
    const bodyText = document.body?.innerText || "";

    // 1) DOM 라벨-값 쌍 우선 탐색
    const labelCandidates = Array.from(document.querySelectorAll("th, td, dt, strong, span, li, p, b"));
    const lookup = {};
    for (const node of labelCandidates) {
      const text = normalizeSpace(node.textContent || "");
      if (!text) continue;
      if (isMemoryLabel(text)) {
        const value = cleanLimitValue(readNeighborValue(node));
        if (value) lookup.memoryLimit = value;
      }
      if (isTimeLabel(text)) {
        const value = cleanLimitValue(readNeighborValue(node));
        if (value) lookup.timeLimit = value;
      }
    }

    // 2) 텍스트 정규식 fallback
    const memoryRegex = /(메모리(?:\s*제한)?|memory\s*limit)\s*[:：]?\s*([^\n]{1,120})/i;
    const timeRegex = /(시간(?:\s*제한)?|실행\s*시간|time\s*limit)\s*[:：]?\s*([^\n]{1,160})/i;
    const memoryFromText = cleanLimitValue((bodyText.match(memoryRegex) || [])[2] || "");
    const timeFromText = cleanLimitValue((bodyText.match(timeRegex) || [])[2] || "");

    return {
      memoryLimit: lookup.memoryLimit || memoryFromText || "",
      timeLimit: lookup.timeLimit || timeFromText || ""
    };
  }

  function readNeighborValue(node) {
    const row = node.closest("tr");
    if (row) {
      const cells = Array.from(row.querySelectorAll("th, td"));
      if (cells.length >= 2) {
        const index = cells.indexOf(node.closest("th, td"));
        if (index >= 0 && cells[index + 1]) {
          return normalizeSpace(cells[index + 1].textContent || "");
        }
      }
    }

    const next = node.nextElementSibling;
    if (next) {
      const text = normalizeSpace(next.textContent || "");
      if (text) return text;
    }

    return normalizeSpace(
        (node.parentElement?.textContent || "").replace(node.textContent || "",
            ""));
  }

  function normalizeSpace(value) {
    return (value || "").replace(/\s+/g, " ").trim();
  }

  function cleanLimitValue(value) {
    return normalizeSpace(value).replace(/^[:：]\s*/, "");
  }

  function isMemoryLabel(text) {
    const normalized = normalizeSpace(text).replace(/[:：]$/, "");
    return /^(메모리|메모리\s*제한|memory\s*limit)$/i.test(normalized);
  }

  function isTimeLabel(text) {
    const normalized = normalizeSpace(text).replace(/[:：]$/, "");
    return /^(시간|시간\s*제한|실행\s*시간|time\s*limit)$/i.test(normalized);
  }

  /**
   * README 표시용: 선택한 언어에 해당하는 시간 제한만 초 단위 숫자로 추출.
   * 추출 실패 시 원문 전체(timeText)를 그대로 둔다. timeText가 비면 "파싱 실패".
   */
  function formatTimeLimitSecondsForReadme(timeText, lang) {
    const raw = normalizeSpace(timeText || "");
    if (!raw || raw === "파싱 실패") {
      return raw || "파싱 실패";
    }

    const langKey = lang === "cpp" ? "cpp" : lang === "python" ? "python" : lang === "c" ? "c" : "java";
    const patterns = {
      java: [/Java의\s*경우\s*(\d+(?:\.\d+)?)\s*초/i, /\bJava\b[^.\n]*?(\d+(?:\.\d+)?)\s*초/i],
      python: [/Python의\s*경우\s*(\d+(?:\.\d+)?)\s*초/i, /\bPython\b[^.\n]*?(\d+(?:\.\d+)?)\s*초/i],
      cpp: [/C\+\+\s*의\s*경우\s*(\d+(?:\.\d+)?)\s*초/i, /\bC\+\+\b[^.\n]*?(\d+(?:\.\d+)?)\s*초/i],
      c: [/\bC\s*의\s*경우\s*(\d+(?:\.\d+)?)\s*초/i]
    };

    const list = patterns[langKey] || patterns.java;
    for (const re of list) {
      const m = raw.match(re);
      if (m) {
        return m[1];
      }
    }
    return raw;
  }

  function buildSolutionTemplate() {
    return `import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Solution {

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder sb = new StringBuilder();
        // TODO: 풀이를 작성하세요.

        System.out.println(sb);
    }
}
`;
  }

  function buildTestHelperTemplate() {
    return `import java.io.ByteArrayOutputStream;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.PrintStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.charset.StandardCharsets;

public class TestHelper {
    private static final String INPUT_FILE = "res/input.txt";
    private static final String OUTPUT_FILE = "res/output.txt";
    private static final String ANSI_RESET = "\u001B[0m";
    private static final String ANSI_RED = "\u001B[31m";
    private static final String ANSI_GREEN = "\u001B[32m";
    private static final String ANSI_CYAN = "\u001B[36m";

    public static void main(String[] args) throws Exception {
        String actual = runWithSampleInput();
        String expected = loadExpectedOutput();

        if (expected.isEmpty()) {
            System.out.println(ANSI_CYAN + "[안내] res/output.txt 파일이 없어 결과 비교를 생략합니다." + ANSI_RESET);
            System.out.println("[실제 출력]");
            System.out.println(actual);
            return;
        }

        boolean pass = actual.equals(expected);

        if (pass) {
            System.out.println("===============");
            System.out.println("테스트 완료");
            System.out.println(ANSI_GREEN + "주어진 케이스에 대해 잘 동작하고 있습니다." + ANSI_RESET);
        } else {
            System.out.println(ANSI_RED + "====== 출력이 기대값과 다릅니다 ======" + ANSI_RESET);
            System.out.println("[기대 값]");
            System.out.println(expected);
            System.out.println();
            System.out.println("[실제 값]");
            System.out.println(actual);
        }
    }

    private static String runWithSampleInput() throws Exception {
        InputStream originIn = System.in;
        PrintStream originOut = System.out;

        try {
            InputStream testIn = new FileInputStream(INPUT_FILE);
            ByteArrayOutputStream testOut = new ByteArrayOutputStream();
            PrintStream testPrint = new PrintStream(testOut, true, StandardCharsets.UTF_8);

            System.setIn(testIn);
            System.setOut(testPrint);

            Solution.main(new String[0]);

            return normalize(testOut.toString(StandardCharsets.UTF_8));
        } finally {
            System.setIn(originIn);
            System.setOut(originOut);
        }
    }

    private static String loadExpectedOutput() throws IOException {
        Path outputPath = Path.of(OUTPUT_FILE);
        if (!Files.exists(outputPath)) {
            return "";
        }
        return normalizeNewlines(Files.readString(outputPath, StandardCharsets.UTF_8)).trim();
    }

    private static String normalize(String value) {
        return normalizeNewlines(value).trim();
    }

    private static String normalizeNewlines(String value) {
        if (value == null) {
            return "";
        }
        return value.replace("\\r\\n", "\\n").replace("\\r", "\\n");
    }
}
`;
  }

  function buildReadme(problem, lang) {
    const timeDisplay = formatTimeLimitSecondsForReadme(problem.timeLimit, lang);
    return `# ${problem.title}

> 문제 번호 : ${problem.number}

| 메모리 제한 | 시간 제한 (초) |
|--------|-------|
| ${problem.memoryLimit} | ${timeDisplay} |

## 문제 설명

${problem.description}
`;
  }
})();
