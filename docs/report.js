const rail = document.querySelector('.rail');
const toggle = document.querySelector('#toggle');
const printButton = document.querySelector('#print');
const links = [...document.querySelectorAll('nav a')];
const sections = links.map(link => document.querySelector(link.hash));
const questions = [...document.querySelectorAll('#questions details')];
const expand = document.querySelector('#expand');

function setMenu(open) {
  rail.classList.toggle('expanded', open);
  toggle.setAttribute('aria-expanded', String(open));
}

function markSection() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atEnd ? sections.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= 120);
  links.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function openQuestion(hash) {
  const question = questions.find(item => item.id === hash.slice(1));
  if (question) question.open = true;
}

function updateExpandLabel() {
  if (expand) expand.textContent = questions.every(item => item.open) ? '모두 접기' : '모두 펼치기';
  markSection();
}

document.documentElement.classList.add('enhanced');
toggle.hidden = false;
printButton.hidden = false;
if (expand) expand.hidden = false;
openQuestion(location.hash);
window.addEventListener('hashchange', () => openQuestion(location.hash));
document.querySelector('#main').addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link) openQuestion(link.hash);
});
questions.forEach(item => item.addEventListener('toggle', updateExpandLabel));
expand?.addEventListener('click', () => {
  const open = questions.some(item => !item.open);
  questions.forEach(item => { item.open = open; });
});
let collapsed = [];
const localFiles = new Map();
window.addEventListener('beforeprint', () => {
  collapsed = questions.filter(item => !item.open);
  collapsed.forEach(item => { item.open = true; });
  // A PDF made from the offline copy must not embed the reader's local paths.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[download], a[href^="images/"]').forEach(link => {
      localFiles.set(link, link.getAttribute('href'));
      link.removeAttribute('href');
    });
  }
});
window.addEventListener('afterprint', () => {
  collapsed.forEach(item => { item.open = false; });
  localFiles.forEach((href, link) => link.setAttribute('href', href));
  localFiles.clear();
});
printButton.addEventListener('click', () => window.print());
toggle.addEventListener('click', () => setMenu(!rail.classList.contains('expanded')));
rail.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && rail.classList.contains('expanded')) {
    setMenu(false);
    toggle.focus();
  }
});
window.addEventListener('scroll', markSection, { passive: true });
window.addEventListener('resize', markSection);
markSection();

function showQuestReplay() {
  const choice = document.querySelector('#quest-step');
  const stages = [...document.querySelectorAll('#quest-stages [data-stage]')];
  for (const row of stages) {
    choice.append(new Option(row.cells[0].textContent, row.dataset.stage));
  }
  choice.value = 'B1';
  function displayStage() {
    const row = stages[choice.selectedIndex];
    for (const [index, field] of [[1, 'qa'], [2, 'proof']]) {
      const ids = row.cells[index].textContent.trim().split(/\s+/);
      document.querySelector(`#quest-${field}-count`).textContent = `${ids.length}건`;
      document.querySelector(`#quest-${field}`).textContent = ids.map(id => `TC-${id}`).join(' · ');
    }
    document.querySelector('#quest-verdict').textContent = row.cells[3].textContent;
    document.querySelector('#quest-reason').textContent = row.cells[4].textContent;
    document.querySelector('#quest-preview').classList.toggle('fault', row.dataset.stage === 'X');
  }
  choice.addEventListener('change', displayStage);
  displayStage();
  document.querySelector('#quest-preview').hidden = false;
}

function showRuleLookup(entries) {
  const choice = document.querySelector('#source-choice');
  const labels = {
    EffectivePatchChange: '실제로 달라진 패치 항목',
    TeamPatchScopes: '팀별 패치 영향 범위',
    SpecialRetestPolicy: '특별 점검 대상',
    OfficialAutoPassRate: '공식 자동화 통과율',
    RetestRunPass: 'QA 실행 통과',
    PathVerifiedPass: '출시 검증 인정',
    BlockerPolicy: '출시 차단 결함',
    FlattenedBoxAndAlignment: '상자 기획·설정·공시 확률 비교',
    ProbTolerance: '상자 추첨 표본과 이상 징후 판정',
    ReleaseGateVerdict: '최종 출시 판정'
  };
  const examples = new Map([
    ['PathEventOfRun', '획득 기록과 테스트 실행의 연결'],
    ['PathEventForItem', '획득 기록과 아이템의 연결'],
    ['BotPathEvent.acquisition_mode', '아이템 획득 방식'],
    ['QuestReqNeedsItem', '퀘스트 요구 조건과 아이템의 연결'],
    ['TestCoversQuest', '테스트와 퀘스트의 연결'],
    ['Defect.crash_tag', '결함의 크래시 표시'],
    ['ServerConfigForBuild', '상자 설정과 빌드의 연결']
  ]);
  const groups = new Map();
  const rows = [['구분', 'Ontology 속성 또는 관계', '원본 열 또는 연결 키', '의미', '직접 참조 수', '검토할 규칙', '규칙 이름']];
  function addChoice(group, text, index) {
    if (!groups.has(group)) {
      const section = document.createElement('optgroup');
      section.label = group;
      choice.append(section);
      groups.set(group, section);
    }
    groups.get(group).append(new Option(text, index));
  }
  for (const [key, label] of examples) {
    addChoice('보고서 사례', label, entries.findIndex(entry => entry.name === key));
  }
  entries.forEach(({ name, source, meaning, rules }, index) => {
    const property = name.includes('.');
    const group = property ? source.slice(0, source.lastIndexOf('.')) : '관계';
    addChoice(group, `${name} · ${meaning}`, index);
    rows.push([property ? '속성' : '관계', name, source, meaning, rules.length,
      rules.map(rule => labels[rule]).join(' · '), rules.join(' · ')]);
  });
  function displayRules() {
    const { name, source, rules } = entries[choice.value];
    document.querySelector('#source-binding').textContent = `${name} · ${source}`;
    document.querySelector('#rule-count').textContent = rules.length
      ? `직접 참조한 규칙 ${rules.length}개` : '등록된 직접 참조 0개 · 영향이 없다는 뜻은 아닙니다.';
    document.querySelector('#linked-rules').replaceChildren(...rules.map(rule => {
      const item = document.createElement('li');
      item.textContent = `${labels[rule]} (${rule})`;
      return item;
    }));
  }
  choice.addEventListener('change', displayRules);
  displayRules();
  const csv = rows.map(row => row.map(cell => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n');
  document.querySelector('#download-map').href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  document.querySelector('#rule-lookup').hidden = false;
}

showQuestReplay();
showRuleLookup(qaRuleMap);
