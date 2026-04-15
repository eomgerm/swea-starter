/**
 * fileHandlers.js - 파일 생성 및 다운로드 관련 함수들
 */

async function generateStarterFiles(lang) {
  if (lang !== "java" && lang !== "python") {
    throw new Error(`현재는 Java와 Python만 지원합니다.`);
  }

  const problem = extractProblemInfo();
  const folderName = `p${problem.number}`;
  const picker = await window.showDirectoryPicker({ mode: "readwrite" });
  const problemDir = await picker.getDirectoryHandle(folderName, { create: true });
  const resDir = await problemDir.getDirectoryHandle("res", { create: true });
  const sampleInput = await downloadSampleFile("in", problem.contestProbId);
  const sampleOutput = await downloadSampleFile("out", problem.contestProbId);

  if (lang === "java") {
    const srcDir = await problemDir.getDirectoryHandle("src", { create: true });
    await writeTextFile(srcDir, "Solution.java", buildSolutionTemplate(problem));
    await writeTextFile(srcDir, "TestHelper.java", buildTestHelperTemplate());
  } else if (lang === "python") {
    await writeTextFile(problemDir, "solution.py", buildSolutionTemplatePython(problem));
    await writeTextFile(problemDir, "test_helper.py", buildTestHelperTemplatePython());
  }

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

