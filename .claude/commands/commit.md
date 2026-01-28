# Commit Command

이 세션에서 완료한 작업을 정리하고 커밋합니다.

## 실행 단계

1. **TODO.md 업데이트**

   - `.claude/TODO.md` 파일을 읽습니다
   - "진행 중" 섹션에서 완료된 항목을 "완료" 섹션으로 이동합니다
   - 이번 세션에서 작업한 내용을 기록합니다

2. **변경 사항 확인**

   - `git status`로 변경된 파일 목록을 확인합니다
   - `git diff`로 변경 내용을 검토합니다

3. **커밋 메시지 작성**

   - CLAUDE.md의 커밋 컨벤션을 따릅니다
   - 형식: `<type>: <subject>`
   - type: feat, fix, docs, refactor, test, style, chore

4. **커밋 실행**
   - 변경된 파일들을 `git add`합니다
   - 작성한 메시지로 `git commit`합니다

## 주의사항

- `.env`, credentials 등 민감한 파일은 커밋하지 않습니다
- 커밋 전 사용자에게 메시지를 확인받습니다
- push는 하지 않습니다 (사용자가 요청한 경우에만)
