# 나의 영어 공부

유학(2년 뒤)과 토플을 준비하면서 생활 영어도 같이 키우는 개인 학습 사이트.

## 1단계 기능
- **오늘의 루틴**: 하루 약 90분. 복습과 단어는 늘 넣고, 나머지는 오답 노트·최근 정답률·쉰 날을 보고 네 영역에서 골라 준다 (`src/lib/routine.ts`). 직접 바꿀 수도 있다
- **단어장**: 기초 단어 340개, 직접 추가, 발음 듣기(브라우저 음성), AI 예문
- **단어 테스트**: 영→한, 한→영, 듣고 쓰기, 빈칸 채우기. 틀리면 오답 노트로
- **오답 노트 + 오늘의 복습**: 1·3·7·14일 간격 반복, 3번 연속 맞히면 졸업
- **출석·학습 기록**: 복습 완료 또는 30분 이상 공부 시 출석, 달력, 연속 출석, 한 달 2번 쉬는 날
- **단계·졸업 조건**: 기간이 아니라 실력 기준

## 사용법
`dist/index.html`을 더블클릭해서 Chrome으로 열면 된다. 기록은 그 브라우저 안(IndexedDB)에 저장된다.
설정에서 Gemini API 키(https://aistudio.google.com/apikey)를 넣으면 AI 예문, 뜻 채우기가 켜진다.

## 개발
```
npm install
npm run dev     # 개발 서버
npm run build   # dist/index.html 한 파일로 빌드
```

## 구조
- `src/db/db.ts` 데이터 모델. 오답(`mistakes`)과 학습 기록(`sessions`, `days`)은 이후 받아쓰기·회화·작문도 같은 테이블을 쓴다.
- `src/ai/provider.ts` AI 인터페이스, `src/ai/gemini.ts` Gemini 구현. Claude로 바꾸려면 구현만 하나 추가.
- `src/lib/srs.ts` 간격 반복, `src/lib/log.ts` 출석·학습 기록, `src/lib/stage.ts` 단계·졸업 조건, `src/lib/routine.ts` 맞춤 루틴(새 연습 유형은 `ROUTINE_ITEMS`에 추가).

## 문제 오류 확인
결과 화면마다 있는 '문제 오류 확인' 버튼(`src/components/ProblemCheck.tsx`)을 누르면 AI가 정답과 표현의 자연스러움을 검수하고(`auditProblem`), 잘못된 문제는 바로 고쳐 저장한다. 되돌리기도 된다.
- 문제 종류마다 고칠 수 있는 내용·검사·저장 방법은 `src/lib/problemFix.ts`의 `...Target` 함수. 새 문제 유형을 만들면 여기에 하나 추가한다.
- DB에 있는 문제(단어, 리스닝, 문장 만들기, 오답 노트)는 그 행을 고치고, 원래 문장은 `orig`에 남긴다.
- 같은 영어 문장이 여러 문제에 있으면(라이팅·스피킹으로 함께 담은 모범 답변, 받아쓰기와 따라 말하기) `replaceEverywhere`가 모두 함께 고친다.
- 코드에 있는 문제(지문, 모의고사)는 고친 내용을 settings의 `quizFixes`에 두고 열 때 덮어쓴다. 그래서 고친 내용은 그 사용자에게만 보인다.

## 직접 쓴 답 채점
작문 오답 고쳐 쓰기와 한국어 보고 쓰기 복습은 `src/lib/gradeWriting.ts`가 채점한다. 정답과 같으면 바로, 다르면 AI(`judgeWriting`)가 뜻과 문법을 보고 판단한다. 키가 없거나 AI가 실패하면 글자만 비교하고, 그때만 결과를 직접 바꿀 수 있다. 내 책의 해석 문제 복습은 AI가 책 쪽을 보고 채점한다.

## 복습은 한 번에 한 문제
여러 문장짜리 모범 답변과 회화 첨삭은 문장마다(`src/lib/sentences.ts`), 단어 완성 문단은 틀린 빈칸마다 따로 담는다. 그래야 이미 아는 것은 먼저 졸업하고 어려운 것만 남는다. 나누기 전 전체 답변은 `whole`에 둔다. 예전에 묶어서 담은 것은 사이트를 열 때와 백업을 불러올 때 `splitBundledMistakes`가 복습 날짜와 연속 정답을 그대로 둔 채 나눈다. 졸업한 것은 나누지 않는다.

## 새 토플 유형 연습
- 리스닝: 문장 받아쓰기(단어별 채점), 응답 고르기(Listen and Choose a Response)
- 스피킹: 듣고 따라 말하기(브라우저 음성 인식으로 채점), AI 인터뷰(질문 4개, Gemini 평가)
- 라이팅: 문장 만들기(Build a Sentence), 이메일·일기 AI 첨삭
- 틀린 것은 모두 오답 노트로 모여 간격 반복 복습에 나온다. 음성 인식은 크롬·엣지에서 동작한다.

## 2026년 개정 토플 콘텐츠
모든 지문·대본·문제는 직접 썼다. 저장소가 공개라서 시중 교재나 ETS의 원문·음성은 넣지 않는다.
- 리딩(`#/reading`): `src/data/reading.ts`. 긴 듣기(`#/listening?tab=talk`): `src/data/longListening.ts`
- 미니 모의고사(`#/mini`): `src/data/miniTests.ts`. 영역마다 3문제, 화면은 실전 모의고사의 `Runner`를 같이 쓴다.
- 유형별 공략(`#/guide`): `src/data/guide.ts`
- 내 책(`#/book`): 가지고 있는 교재 PDF·음성을 그 브라우저에 저장해 여는 화면. `src/book/`(별도 IndexedDB `english-study-book`, 드라이브 연결 시 필기는 `backup.ts`, 파일은 `bookDrive.ts`로 내 드라이브 앱 폴더에 백업), 쪽·문제 번호 안내표 `src/data/bookIndex.ts`(책 내용은 없음)
  - 쪽 맞추기 `src/book/bookMap.ts`: 안내표와 좌표는 562쪽 스캔본 기준이고, 쪽이 더 있거나 빠진 같은 스캔본은 쪽의 밝기 무늬(`src/data/bookPrints.ts`)를 견줘 번호를 맞춤
  - 책 위에서 풀기: 보기·빈칸·단어 카드·글 칸 자리 좌표 `src/data/bookSpots.ts`, 쪽 위 단추 `SpotLayer.tsx`, 답안지 상태와 채점 `useSheet.ts`(정답은 해설 쪽을 AI가 읽어 `keys` 표에 저장해 두고 다시 씀. 해석·메모는 AI가 뜻을 보고 채점, 이메일·토론 글은 첨삭)
- 책 진도·출석(`#/bookplan`): `src/book/plan.ts`. 책을 설명 쪽과 문제로 나눠 걸리는 시간을 어림하고, 책 전체를 30·60·90번으로 나눈 것이 하루 분량(기본 60). 끝낸 것은 책 DB의 `steps`, 날마다의 시간과 분량은 `days`에 둔다. 책을 보는 동안 `useBookTracker.ts`가 저절로 적는다. 루틴과 사이트 출석 규칙에는 영향을 주지 않는다.
- 응답·문장·상황별 따라 말하기·토론·시험 표현: `src/data/toefl2026.ts` (`seedToefl2026IfNeeded`)
- 지문 문제의 오답은 `quizKey`(지문 id + 질문 번호)로 저장하고, 복습 때 지문이나 소리와 함께 그 문제만 다시 낸다(`src/lib/quiz.ts`).
  단어 완성은 틀린 빈칸마다 한 문제(`rw01#w3`)이고, 복습에서는 나머지 빈칸을 채워서 보여 준다.
  이미 배포한 지문의 id와 질문 순서는 바꾸지 않는다.
