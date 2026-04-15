/**
 * builders.js - 템플릿 생성 관련 함수들
 */

function buildSolutionTemplate(problem) {
  return `
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

/*
    SWEA ${problem.number}번 ${problem.title}
*/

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

function buildSolutionTemplatePython(problem) {
  return `"""
SWEA ${problem.number}번 ${problem.title}
"""
import sys
input = sys.stdin.readline
print = sys.stdout.write

# TODO: 풀이를 작성하세요.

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

function buildTestHelperTemplatePython() {
  return `import sys
import subprocess
from pathlib import Path

INPUT_FILE = "res/input.txt"
OUTPUT_FILE = "res/output.txt"

# ANSI 색상 코드
ANSI_RESET = "\\033[0m"
ANSI_RED = "\\033[31m"
ANSI_GREEN = "\\033[32m"
ANSI_CYAN = "\\033[36m"


def normalize(text):
    """줄바꿈 정규화 및 공백 제거"""
    if not text:
        return ""
    return text.replace("\\r\\n", "\\n").replace("\\r", "\\n").strip()


def run_with_sample_input():
    """sample input으로 solution.py 실행"""
    try:
        with open(INPUT_FILE, "r", encoding="utf-8") as f:
            input_data = f.read()
        
        result = subprocess.run(
            [sys.executable, "solution.py"],
            input=input_data,
            capture_output=True,
            text=True,
            encoding="utf-8"
        )
        return normalize(result.stdout)
    except Exception as e:
        print(f"Error running solution: {e}")
        return ""


def load_expected_output():
    """예상 출력 파일 로드"""
    output_path = Path(OUTPUT_FILE)
    if not output_path.exists():
        return ""
    
    with open(output_path, "r", encoding="utf-8") as f:
        return normalize(f.read())


def main():
    actual = run_with_sample_input()
    expected = load_expected_output()
    
    if not expected:
        print(f"{ANSI_CYAN}[안내] res/output.txt 파일이 없어 결과 비교를 생략합니다.{ANSI_RESET}")
        print("[실제 출력]")
        print(actual)
        return
    
    if actual == expected:
        print("===============")
        print("테스트 완료")
        print(f"{ANSI_GREEN}주어진 케이스에 대해 잘 동작하고 있습니다.{ANSI_RESET}")
    else:
        print(f"{ANSI_RED}====== 출력이 기대값과 다릅니다 ======{ANSI_RESET}")
        print("[기대 값]")
        print(expected)
        print()
        print("[실제 값]")
        print(actual)


if __name__ == "__main__":
    main()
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

