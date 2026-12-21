# 게임 QA 출시 판단과 Fabric Ontology · PoC 실측 결과

**보고서: https://babytt2.github.io/fabric-ontology-game-qa/**

**한눈에 보기: https://babytt2.github.io/fabric-ontology-game-qa/at-a-glance.html** — 상황과 답, Fabric 판정 흐름, 관계·대비·What-if·시점에서 확인한 결과를 한 페이지에 정리했습니다.

게임 기준 데이터는 Lakehouse에, QA 실행·아이템 획득 기록은 Eventhouse에 두고, 출시 판단 기준을 Fabric IQ Ontology에 배포해 측정한 결과입니다. 가상 게임 ‘스타폴 크로니클’의 합성 데이터를 썼습니다. 실제 서비스 데이터나 특정 고객 환경의 성능 수치가 아닙니다.

## 핵심 결과

- **판정을 가른 것은 데이터가 아니라 기준입니다.** 실행 기록이 같아도 증거 규칙에서 관계 3개가 빠지면 보류해야 할 빌드를 통과시켰습니다.
- **원본에 연결된 정의는 사본을 관리할 필요가 없습니다.** 원본 값을 14번 정정·복원하는 동안 Ontology 정의를 다시 게시하지 않았고, 해당 판정 32건이 모두 맞았습니다. 관계를 별도 그래프에 복사한 로컬 비교에서는 14번 동기화해야 했습니다.
- **기준 변경은 한 번의 배포로 반영됩니다.** 정의 갱신을 시작한 시점부터 REST는 약 4초, MCP 규칙 참조는 8~9초 안에 새 기준을 반환했습니다. 판정 코드는 고치지 않았습니다.
- **정확도나 속도에서 앞선 것은 아닙니다.** 같은 정의를 OneLake의 JSON 파일로 읽은 경로도 정확도가 같았고 판정은 더 빨랐습니다(중앙값 2.9초 대 6.8초). Ontology의 가치는 판정 기준을 원본에 연결된 하나의 정의로 배포해 여러 팀과 도구, AI가 함께 읽게 하는 데 있습니다.
- **수치의 성격.** Fabric 실측의 48/48은 고정된 판정 코드의 결과이며 AI 정답률이 아닙니다. AI 질의 결과(94문항 완전 정답: 스키마만 34건, 공통 사전 64건, Ontology MCP 67건)와 문항 성격별 결과, 측정 조건은 보고서 07절과 10절에 있습니다.

사용한 Fabric IQ Ontology 기능은 2026년 12월 기준 미리 보기입니다.

## 결과 자료

보고서와 결과 파일은 [`docs`](docs) 폴더에 있습니다. 각 수치를 결과 파일에서 다시 세는 방법은 보고서 10절 ‘결과 파일로 수치 확인하기’에 있습니다.

| 파일 | 내용 |
|---|---|
| [`qa-graph-live-results.csv`](docs/qa-graph-live-results.csv) | Fabric·Eventhouse 판정 104행. 네 목록, 사유, 근거 실행·획득 ID와 구간별 시간 |
| [`qa-graph-live-changes.csv`](docs/qa-graph-live-changes.csv) · [`qa-graph-live-publishes.csv`](docs/qa-graph-live-publishes.csv) | 원본 정정·늦은 기록 반영 15행, 정의 게시·반영 10행 |
| [`qa-graph-live-initial.csv`](docs/qa-graph-live-initial.csv) | 원본 정정 단계에서 중단된 첫 실행의 시작 판정 4행(집계 제외) |
| [`qa-graph-history.kql`](docs/qa-graph-history.kql) | 실행·획득 기록 조회에 쓴 KQL |
| [`qa-graph-results.csv`](docs/qa-graph-results.csv) · [`qa-graph-answers.csv`](docs/qa-graph-answers.csv) | GraphDB 사본과의 비교 180행, 기대값 10행 |
| [`qa-graph-changes.csv`](docs/qa-graph-changes.csv) · [`qa-graph-bindings.csv`](docs/qa-graph-bindings.csv) · [`qa-graph-definitions.csv`](docs/qa-graph-definitions.csv) | 정정·복원 때 교체한 연결, 원본 키와 규칙별 참조, 네 구성의 정의 변경 |
| [`qa-quest-local.csv`](docs/qa-quest-local.csv) · [`qa-quest-criteria.csv`](docs/qa-quest-criteria.csv) · [`qa-quest-replay.csv`](docs/qa-quest-replay.csv) · [`qa-quest-rule.json`](docs/qa-quest-rule.json) | 정의 변경 로컬 비교, 규칙 적용 예, 저장된 연결 키로 다시 계산한 4문항, 두 규칙의 명세 |
| [`qa-results.csv`](docs/qa-results.csv) · [`qa-turns.csv`](docs/qa-turns.csv) · [`qa-bindings.csv`](docs/qa-bindings.csv) | AI 초기 10문항 채점, 응답별 처리, Lakehouse와 Ontology 연결 |
| [`qa-expanded-results.csv`](docs/qa-expanded-results.csv) | AI 94문항의 답과 채점 |
| [`qa-policy-live-results.csv`](docs/qa-policy-live-results.csv) · [`qa-policy-cases.csv`](docs/qa-policy-cases.csv) | 정책 변경 AI 실측 336행, 로컬 모의 시험 616행 |
| [`dictionary-v1.txt`](docs/dictionary-v1.txt) | AI에 제공한 공통 사전 원문 |
