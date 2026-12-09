# 새김자막 일반 사전 v2026.12.09b

새김자막(Saegim) 크롬 확장이 자막 위에 한자·원어와 뜻을 띄울 때 쓰는 **일반 사전**이다.
K팝 곡별 데이터와 가사는 이 묶음에 들어 있지 않다.

## 파일과 개수

한 줄에 항목 하나인 JSONL(UTF-8)이다. 각 파일 첫 줄은 `{"_meta": ...}`로 층 이름·라이선스·원출처·행 수·생성 커밋을 담는다.

| 파일 | 층 | 행 수 | 라이선스 | 원출처 |
|---|---|---:|---|---|
| `words-core.jsonl` | 기본 사전(확장 내장) | 2,075 | CC BY-SA 4.0 | 국립국어원 「한국어 학습용 어휘 목록」(https://www.korean.go.kr), 공공누리 제1유형 — 표제어·원어·등급(level)<br>새김자막(Saegim) — 뜻(gloss)·문맥 낱말(keywords)·고유명사 항목 |
| `words-nikl-expansion.jsonl` | 학습용 어휘 목록 확장 | 440 | CC BY-SA 4.0 | 국립국어원 「한국어 학습용 어휘 목록」(https://www.korean.go.kr), 공공누리 제1유형 — 표제어·원어·등급 |
| `words-urimalsaem.jsonl` | 우리말샘 표제어 | 22,132 | CC BY-SA 2.0 KR | 국립국어원 우리말샘(https://opendict.korean.go.kr), CC BY-SA 2.0 KR — 표제어·원어<br>새김자막(Saegim) — 낱말 단위 훈음(hun): AI 두 모델 독립 판정 일치분 |
| `hanja-hun-ko.jsonl` | 한자 훈음(글자) | 1,028 | CC BY-SA 4.0 | 한국어 위키낱말사전(https://ko.wiktionary.org), CC BY-SA 4.0 |
| `word-hun-ko.jsonl` | 낱말 단위 훈음 | 262 | CC BY-SA 4.0 | 한국어 위키낱말사전(https://ko.wiktionary.org)·영어 위키낱말사전(https://en.wiktionary.org), CC BY-SA 4.0 — 글자 훈<br>새김자막(Saegim) — 낱말 소리에 맞는 읽기 선택(AI 두 모델 합의 포함) |
| `char-gloss.jsonl` | 글자 뜻(영어·베트남어·스페인어) | 1,545 | CC BY-SA 4.0 | 새김자막(Saegim) — AI 두 모델 합의분<br>베트남어 독음 대조 자료: Unicode, Inc. Unihan Database(https://www.unicode.org/charts/unihan.html), Unicode License V3(kVietnamese, 값을 옮겨 싣지 않고 대조에만 사용)·한국어 위키낱말사전(https://ko.wiktionary.org)·영어 위키낱말사전(https://en.wiktionary.org), CC BY-SA 4.0 |
| `word-gloss.jsonl` | 낱말 뜻(영어·베트남어·스페인어) | 4,570 | CC BY-SA 2.0 KR | 국립국어원 한국어기초사전(https://krdict.korean.go.kr), CC BY-SA 2.0 KR — 대역어<br>새김자막(Saegim) — 대역어 중 하나를 AI 두 모델이 따로 골라 같을 때만 채택, 이어 품질 관문(기초사전 첫 뜻풀이 대역어 + 셋째 모델 확인) 통과분만 |
| `hanja-ja.jsonl` | 일본 신자체 대응 | 293 | CC BY-SA 4.0 | 새김자막(Saegim) — AI 두 모델 합의, 자형이 바뀌는 글자만 |
| `hanja-zht.jsonl` | 번체(대만) 자형 대응 | 44 | Unicode License V3 | Unicode, Inc. Unihan Database(https://www.unicode.org/charts/unihan.html), Unicode License V3 |

- `words-core.jsonl`: 확장 content.js 의 DICTIONARY. label=원어(한자 또는 로마자), level=학습용 어휘 목록 등급(A/B/C, 목록 밖이면 없음).
- `words-nikl-expansion.jsonl`: dict-expansion.js. 목록의 원어와 글자 훈음 표만으로 기계적으로 만든 항목(AI가 지은 뜻 없음).
- `words-urimalsaem.jsonl`: dict-urimalsaem.js. 우리말샘 표제어 중 AI 두 모델이 따로 판정해 둘 다 맞다고 한 낱말만. 외래어는 label이 로마자 원어.
- `hanja-hun-ko.jsonl`: content.js 의 HANJA_HUN. 한자 한 글자의 훈·음(예: 天 → 하늘 천).
- `word-hun-ko.jsonl`: content.js 의 HUN_BY_WORD. 한 글자에 읽기가 여럿일 때 낱말 소리에 맞춘 훈음.
- `char-gloss.jsonl`: dict-hun-en/vi/es.js 의 HUN_EN·HUN_VI·HUN_ES. 낱말을 이루는 한자 글자별 뜻(' · '로 구분). vi_type=sino_vietnamese_reading 이면 한월 독음.
- `word-gloss.jsonl`: dict-hun-en/vi/es.js 의 WORD_EN·WORD_VI·WORD_ES. 한국어기초사전 대역어에서 고른 낱말 단위 뜻.
- `hanja-ja.jsonl`: dict-hanja-ja.js. 한국 정자 → 일본 신자체.
- `hanja-zht.jsonl`: dict-hanja-zht.js. 한국 정자 → 대만 표준 자형(Unihan 이체 정보로 명백한 것만). Unicode 저작권·허락 고지를 함께 배포해야 한다.

## 라이선스

출처마다 조건이 다르므로 **파일 단위로** 위 표의 라이선스를 따른다.

- 새김자막이 만든 층(뜻·문맥 낱말·AI 판정 결과·글자 뜻·자형 대응)은 CC BY-SA 4.0이다. 저작자 표기: `새김자막(Saegim)`.
- 우리말샘·한국어기초사전에서 온 파일(`words-urimalsaem.jsonl`, `word-gloss.jsonl`)은 원 라이선스 CC BY-SA 2.0 KR을 따른다. 저작자 표기: `국립국어원`.
- 위키낱말사전에서 온 훈음은 CC BY-SA 4.0이다. 저작자 표기: `위키낱말사전 기여자`.
- 「한국어 학습용 어휘 목록」은 공공누리 제1유형(출처 표시)이며, 출처 국립국어원을 표시한다.
- `hanja-zht.jsonl`은 Unicode License V3를 따르며, 재배포할 때 https://www.unicode.org/license.txt 의 저작권·허락 고지를 함께 실어야 한다.
- 국립국어원·위키미디어 재단·Unicode는 이 묶음을 후원하거나 보증하지 않는다. 바꾸는 과정에서 생긴 오류는 새김자막의 책임이다.

전체 표기 문구는 저장소 최상위 `LICENSE-DICTIONARY`에 있다.

## 만든 방법

- 우리말샘 표제어 층: 국립국어원 우리말샘 표제어와 원어를 받아, 서로 다른 AI 두 모델이 따로 판정해 **둘 다 맞다고 한 것만** 실었다. 갈리거나 한쪽이라도 보류하면 싣지 않았다.
- 글자 뜻·낱말 뜻 층도 AI 두 모델이 따로 골라 값이 같을 때만 실었다. 셋째 모델 다수결은 쓰지 않았다.
- 학습용 어휘 목록 확장 층은 목록의 원어와 글자 훈음 표만으로 기계적으로 만들었다.

### 정답지 검사(우리말샘 표제어 층)

판정할 문항 사이에 일부러 틀리게 만든 훈음(정답지)을 섞고, 두 모델이 그대로 통과시킨 비율(오탐률)을 묶음별로 쟀다.

| 판정 묶음 | 대상 | 틀리게 만든 정답지 | 그대로 통과 | 오탐률 |
|---|---|---:|---:|---:|
| s2-main | 2음절 한자어 | 479 | 2 | 0.42% |
| s1-gen | 3~6음절 한자어 | 471 | 0 | 0.00% |
| s4-main | 외래어 | 50 | 0 | 0.00% |
| 합계 | | 1,000 | 2 | 0.20% |

## 판과 생성 커밋

- 판: v2026.12.09b
- 생성 원본 커밋: `4526bda5f5eeb12a9858ff5b5ae4396a08cf3d3f`
- 새 판은 같은 내보내기 스크립트로 다시 만든다. 숫자는 판마다 늘어날 수 있다.
