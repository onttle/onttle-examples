---
title: "사례 하나에 이미지 여러 장: Onttle로 만드는 에이전시 회사 소개 사이트"
status: draft
example: agency-site
series: "🤖 AI 에이전트로 만들기"
---

<!--
초안입니다. 게시 전에 확인하거나 채울 것:
- 캡처와 녹화 3개: 01-home.png, 02-work-filter.gif, 03-case-gallery.png (docs/assets).
- 썸네일 프리셋을 추가하기 전과 후의 /work 페이지 무게 (BUILD_LOG Step 4의 TODO).
- 걸린 시간 (BUILD_LOG의 Time 표).
- 초안 미리보기 문단: REST가 초안 읽기를 지원하게 되면 고쳐 쓰기.
-->

작은 웹 에이전시의 회사 소개 사이트를 만들었습니다. 사례, 서비스, 팀, 고객 후기를 Onttle 대시보드에서 고치면 1분 안에 사이트에 반영됩니다. 백엔드는 Onttle 하나이고, 사이트는 읽기만 합니다.

- 데모: https://example.onttle.com/agency-site
- 코드: https://github.com/onttle/onttle-examples/tree/main/agency-site

"Northlight Studio"는 이 예제를 위해 지어낸 스튜디오입니다. 고객, 인물, 숫자, 주소도 가상의 값이고, 이미지는 Onttle에서 AI로 만들었습니다.

이번 편에서 볼 것은 세 가지입니다. 파일 여러 개를 담는 FILE 컬럼으로 만든 갤러리, 값 여러 개를 담는 CATEGORY 컬럼으로 만든 서비스 필터, 그리고 5분 뒤 만료되는 파일 주소를 다루는 방법입니다.

## 구성

테이블은 네 개입니다. `services`, `case_studies`, `team_members`, `testimonials`. 카테고리는 Service와 Industry 두 개, 스튜디오 이름이나 연락처 같은 값은 변수 열 개에 둡니다.

화면은 홈, 사례 목록(`/work`), 사례 상세(`/work/[slug]`), 서비스, 소개입니다. 문의 폼은 없고 `contact_email` 변수로 만든 `mailto:` 링크만 있습니다.

## 사례 하나에 이미지 여러 장

`case_studies.gallery`는 "여러 개 허용"을 켠 FILE 컬럼입니다. 응답에는 파일 배열이 대시보드에서 정한 순서대로 옵니다. 파일마다 `meta.width`, `meta.height`가 있어서 `<img>`에 크기를 적어 둘 수 있고, 이미지가 늦게 떠도 화면이 밀리지 않습니다.

갤러리가 빈 사례는 갤러리 영역을 그리지 않습니다.

TODO: 03-case-gallery.png

## 서비스 필터: 사례 하나가 탭 여러 개에 나온다

`case_studies.services`는 값 여러 개를 담는 CATEGORY 컬럼입니다. 사례 하나가 "Web design"과 "Web development" 탭 양쪽에 나옵니다. 탭 순서는 `GET /categories`가 주는 순서, 곧 대시보드에서 정한 순서입니다.

같은 Service 카테고리를 `services` 테이블도 씁니다(값 하나). 그래서 서비스 페이지의 "사례 N건"은 카테고리 값 id로 셉니다.

탭은 `/work?service=<값 id>` 링크입니다. 주소를 공유할 수 있고 JavaScript 없이도 동작합니다.

TODO: 02-work-filter.gif

## 5분 뒤 만료되는 파일 주소

FILE 컬럼이 주는 `presigned_url`은 5분 뒤 만료됩니다. 페이지는 60초마다 다시 만들어지지만 방문이 없으면 훨씬 오래된 HTML이 나갈 수 있고, 메신저 미리보기는 `og:image` 주소를 더 오래 들고 있습니다.

그래서 페이지에는 서명된 주소를 쓰지 않습니다. 모든 이미지가 이 사이트의 `/file/<파일 id>`를 가리키고, 이 경로가 새 주소로 리다이렉트합니다.

여기서 두 가지가 계획과 달랐습니다.

1. 파일 하나를 id로 읽는 엔드포인트가 없습니다. 그 파일을 쓰는 행을 읽어서 찾습니다(`fields=cover,gallery`). 덕분에 게시된 행에 붙은 파일만 이 경로로 열립니다.
2. 이 조회에는 Next.js의 fetch 캐시를 쓰지 않았습니다. `revalidate`는 새로 읽는 동안 오래된 응답을 돌려줄 수 있는데, 오래된 응답 속 주소는 이미 만료됐을 수 있습니다. 캐시 없이 읽고 메모리에 60초만 둡니다.

## SEO 필드와 REFERENCE

사례 상세의 제목과 설명은 행의 SEO 탭에서 읽습니다. 비어 있으면 `title`과 `summary`를, 공유 이미지는 표지를 씁니다.

후기는 `testimonials.case_study` REFERENCE 컬럼으로 사례에 연결됩니다. REFERENCE는 연결된 행의 id만 주므로, 후기 목록과 사례 목록을 따로 읽어 id로 맞춥니다.

## 초안 미리보기는 뺐습니다

처음 계획의 중심은 초안 미리보기였습니다. 공개 API는 게시된 행만 돌려주고, REST로 초안을 읽는 방법이 지금은 없어서 뺐습니다. REST가 초안 읽기를 지원하면 미리보기를 추가할 예정입니다.

## AI 에이전트가 틀린 곳

- 계획 단계에서 REST에 없는 `status=DRAFT`를 전제로 예제를 잡았습니다. 코딩 전에 프로젝트의 API 레퍼런스를 읽고 알았습니다.
- 파일 하나를 읽는 엔드포인트가 있다고 가정했습니다.
- 홈의 서비스 표가 빈 칸을 회색으로 그렸습니다. 첫 캡처에서 보고 고쳤습니다.

자세한 기록은 [BUILD_LOG](BUILD_LOG.md)에 있습니다.
