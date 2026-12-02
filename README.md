# 나의 영어 공부

유학(2년 뒤)과 토플을 준비하면서 생활 영어도 같이 키우는 개인 학습 사이트.

## 1단계 기능
- **오늘의 루틴**: 사이트가 정해주는 하루 약 90분 루틴 (복습 → 새 단어 → 받아쓰기 → 회화 → 작문)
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
- `src/lib/srs.ts` 간격 반복, `src/lib/log.ts` 출석·학습 기록, `src/lib/stage.ts` 단계·루틴·졸업 조건.
