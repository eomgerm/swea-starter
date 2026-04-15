/**
 * content.js - 메인 스크립트
 *
 * 리팩토링된 구조:
 * - parsers.js: 문제 정보 추출 관련 함수들
 * - fileHandlers.js: 파일 생성 및 다운로드 관련 함수들
 * - builders.js: 템플릿 생성 관련 함수들
 * - ui.js: UI 관련 함수들
 */

(function initSweaStarter() {
  const path = window.location.pathname;
  const isTargetPage =
    path.includes("/main/solvingProblem/solvingProblem.do")
  if (!isTargetPage) {
    return;
  }

  if (window.__SWEA_STARTER_LOADED__) {
    return;
  }
  window.__SWEA_STARTER_LOADED__ = true;

  mountFabWhenReady();
})();
