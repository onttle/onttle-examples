---
title: "문의 폼 뒤에 서버를 안 붙였습니다: Onttle로 만드는 학원 홈페이지 템플릿"
status: draft
example: academy-homepage
series: "🤖 AI 에이전트로 만들기"
---

<!--
초안입니다. 2026-12-16 기준으로 앱은 실제 REST API를 아직 호출하지 않았습니다(docs/BUILD_LOG.md).
게시 전에 확인하거나 채울 것:
- 실제 키로 BUILD_LOG의 TODO 전부: REFERENCE·SEO 필드의 실제 응답 모양, 신청 1건 저장, 반영 시간, 쓰기 크레딧.
- "AI 에이전트가 틀린 곳"의 REFERENCE·이미지 주소 항목은 실제로 일어난 일만 남기기.
- 녹화와 캡처 9개 (기획서 2절 목록).
- 걸린 시간.
-->

동네 음악학원 홈페이지를 만들었습니다. 원장님이 Onttle 대시보드에서 수업 모집 상태를 고치면 1분 안에 사이트에 반영되고, 방문자가 보낸 체험 수업 신청은 Onttle 테이블에 쌓여 원장님이 상태를 New에서 Contacted로 바꾸며 처리합니다. 백엔드는 Onttle 하나입니다.

- 데모: https://example.onttle.com/academy-homepage
- 코드: https://github.com/onttle/onttle-examples/tree/main/academy-homepage

"Haneul Music Academy"는 이 예제를 위해 지어낸 학원입니다. 강사, 전화번호, 주소도 가상의 값입니다.

이번 편에서 볼 것은 세 가지입니다. REFERENCE로 엮은 수업·강사·시간표, CMS에 둔 SEO 필드, 그리고 서버 없이 받는 신청과 "문의함"입니다.

## 구성

테이블은 4개입니다. `teachers`, `classes`, `class_sessions`, `inquiries`. 수업은 강사를, 시간표는 수업을, 신청은 관심 수업을 REFERENCE 컬럼으로 가리킵니다. 화면은 첫 화면, 수업 목록·상세, 주간 시간표, 강사 소개, 체험 수업 신청과 완료 화면까지 7개입니다.

## REFERENCE는 id만 준다

REFERENCE 컬럼에는 연결된 행의 내용이 아니라 id만 들어 있습니다. 그래서 수업, 강사, 시간표를 목록 3개로 읽고 서버에서 id로 묶습니다(`joinAcademy`). 수업 10건, 시간표 14건 규모에서는 필터를 고민하는 것보다 전부 읽어 묶는 편이 단순합니다. 호출 3개는 각각 60초 동안 캐시됩니다.

TODO: REST 응답의 실제 모양과 페이지당 호출 수.

## SEO 필드는 원장님 것

`classes` 테이블에 SEO 지원을 켜면 행마다 SEO 탭이 생깁니다. 수업 페이지의 `generateMetadata`는 그 값을 읽기만 합니다. 비어 있으면 `seo_title`은 `title`로, `seo_description`은 `summary`로, `seo_image`는 기본 이미지로 대신합니다. 수업 10건 중 3건은 일부러 비워 두었습니다.

공유 이미지는 한 가지를 조심해야 합니다. Onttle의 파일 주소는 5분 뒤 만료되는데, 메신저는 `og:image` 주소를 훨씬 나중에 다시 읽습니다. 그래서 `og:image`에는 이 앱의 `/photo/<id>`를 넣고, 그 라우트가 새 주소로 302를 보냅니다.

TODO: 05-seo-tab.png, 06-share-preview.png.

## 신청함: 서버 없이 받고, CMS에서 처리한다

신청 폼은 Server Action 하나입니다. 허니팟, 입력 검증, 수업·연령대 id 재확인, 하루 상한 확인, 저장, 완료 화면 순서로 동작합니다. `inquiries` 테이블의 권한 규칙은 읽기까지 모두 Secret key only라서 서버만 읽고 씁니다. 서버도 신청 내용은 읽지 않습니다. 오늘 건수를 셀 때 `fields=created_at`으로 작성 시각만 받습니다.

원장님은 대시보드에서 `inquiries` 테이블을 열어 `status`를 바꿉니다. 관리 화면을 따로 만들지 않았습니다.

공개 데모는 연락처를 받지 않습니다(`DEMO_MODE=true`). 새 테이블의 읽기 규칙 기본값은 Public이므로, 배포 전에 Secret key only로 바꿔야 합니다.

TODO: 03-trial-request.gif, 04-inquiry-inbox-phone.gif, 저장부터 대시보드에 보이기까지 걸린 시간.

## 웹훅 없이 1분

대시보드에서 고친 내용은 웹훅을 보내지 않습니다. 페이지와 각 호출이 60초마다 다시 읽습니다.

TODO: 모집 상태와 SEO 제목을 바꾸고 잰 시간.

## AI 에이전트가 틀린 곳

- 수업 페이지에 `openGraph`를 넣자 레이아웃의 기본 공유 이미지가 사라졌습니다. Next.js는 페이지의 `openGraph`를 부모 것과 합치지 않고 바꿉니다.
- `?class=`를 `useSearchParams`로 읽어 폼 전체가 브라우저에서만 그려졌습니다. JavaScript가 꺼져 있으면 폼이 보이지 않았습니다.
- 오류 문구를 폼 맨 위에 두어, 맨 아래에서 제출한 사람에게 보이지 않았습니다.

TODO: 실제 API에서 틀린 곳(REFERENCE, CATEGORY 배열, 만료되는 주소).
