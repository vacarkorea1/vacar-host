# vacar-host

바카르 호스트 모집·수익 계산기·가이드 페이지. Vercel로 배포한다.

- `public/camping/` : 캠핑카 호스트 모집 페이지
- `public/car/` : 승용차 호스트 모집 페이지 (예정)
- `api/apply.js` : 사전등록 신청서를 이메일로 발송 (DB 저장 없음)

## 규칙
- 바카르 운영 서버(vcr-rms)와 DB는 건드리지 않는다.
- 숫자·정책 문구는 claude.ai 프로젝트 '바카르 개발'의 `바카르-개발-지침.md`를 따른다.
- 위탁운영 수수료율은 표기하지 않는다.

## Vercel 환경변수
| 이름 | 내용 |
|---|---|
| RESEND_API_KEY | Resend API 키 (대표님이 Vercel에 직접 입력) |
| MAIL_TO | 신청서를 받을 이메일 |
| MAIL_FROM | 보내는 주소 (Resend에서 도메인 인증 후) |
