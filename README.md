# SWEA Starter (Chrome Extension)

[Software Expert Academy(SWEA)](https://swexpertacademy.com/main/main.do) 알고리즘 문제 풀이를 위한 템플릿 코드를 자동 생성합니다.

반복적인 **테스트 케이스 복사**, **입출력 코드 작성**은 이제 안녕!

버튼 클릭만으로 프로젝트 생성 및 채점 파일을 **알아서** 만들어 줍니다.

> **여러분은 그냥 문제만 푸세요!!!**

## 🌐 지원 언어
- Java
- Python
- C++ (예정)

## 📜 사용 방법
1. SWEA의 문제 상세 페이지로 이동
2. 우측 하단의 플로팅 버튼 클릭
3. 언어 선택 후 생성 버튼 클릭
4. 저장할 디렉토리 선택
5. IDE에서 ㅂ 생성된 디렉토리를 프로젝트로 열기
6. 솔루션 파일에 풀이를 작성하기.
   - Java의 경우 `Solution.java`
   - Python의 경우 `solution.py`
   - C++ 지원 예정
7. 채점 파일 실행하기
   - Java의 경우 `TestHelper.java`
   - Python의 경우 `test_helper.py`
   - C++ 지원 예정


## 📂 디렉토리 구조

### Java
```text
p{문제 번호}/
├─ README.md
└─ src/
   ├─ Solution.java
   └─ TestHelper.java
└─ res
   ├─ input.txt
   └─ output.txt
```
### Python
```text
p{문제 번호}/
├─ README.md
├─ solution.py 
├─ test_helper.py
└─ res
   ├─ input.txt
   └─ output.txt
```

## 🧭 로드맵
- [ ] 크롬 익스텐션 배포
- [ ] C++ 지원
- [ ] 시간 초과 탐지
- [ ] 기본 언어 설정
- [ ] 템플릿 변경 지원
- [ ] 백준 지원

## ❗ 참고
- 현재 알파 버전으로 파일 생성이 불안정 할 수 있습니다.
- 알파 버전으로 별도로 확장 프로그램 파일을 다운 받아 설치해야 합니다. (자세한 내용은 안내된 절차를 따라주세요.)
- 버그 및 기능 제안은 이슈를 발행해주세요.
- 본 프로젝트는 [PENEKhun/baekjoon-java-starter](https://github.com/PENEKhun/baekjoon-java-starter)의 영감을 받아 제작되었습니다. (제작자님 감사합니다.)

_이 프로젝트의 코드는 **생성형 AI**의 도움을 받아 개발되었습니다._