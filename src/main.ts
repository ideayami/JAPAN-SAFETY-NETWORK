import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];

const SOURCES = [
  { name: '気象庁 防災情報', org: '気象庁', url: 'https://www.jma.go.jp/bosai/', note: '警報・注意報、地震・津波、台風などの公式発表。出典：気象庁ホームページ' },
  { name: '重ねるハザードマップ', org: '国土交通省・国土地理院', url: 'https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/index.html', note: '洪水・土砂災害・津波などの災害リスク情報。出典：ハザードマップポータルサイト' },
  { name: '指定緊急避難場所・指定避難所データ', org: '国土地理院', url: 'https://hinanmap.gsi.go.jp/index.html', note: '市町村が指定した避難場所・避難所の公式データ。最新状況は各市町村に確認してください' },
  { name: '内閣府 防災情報', org: '内閣府', url: 'https://www.bousai.go.jp/', note: '防災政策・災害対応の公式情報' },
  { name: '消防庁', org: '総務省消防庁', url: 'https://www.fdma.go.jp/', note: '災害情報・避難情報の公式発表' },
  { name: '災害用伝言ダイヤル（171）', org: 'NTT', url: 'https://www.ntt-east.co.jp/saigai/voice171/', note: '災害時の安否確認に使う公的な伝言サービス' },
  { name: '災害用伝言サービス', org: '総務省', url: 'https://www.soumu.go.jp/menu_seisaku/ictseisaku/net_anzen/hijyo/dengon.html', note: '災害用伝言ダイヤル（171）・災害用伝言板・災害用伝言板（web171）の公式説明' },
  { name: '災害用伝言板（web171）', org: 'NTT東日本・NTT西日本', url: 'https://www.web171.jp/', note: 'パソコン・スマートフォンから電話番号宛に安否情報（文字）を登録・確認できる公式サービス' },
];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

app.innerHTML = `
  <a class="skip-link" href="#page-root">本文へスキップ</a>
  <header class="site-header">
    <div class="site-header-inner">
      <a class="site-logo" href="#/">JAPAN SAFETY NETWORK</a>
      <nav class="site-nav" aria-label="メインナビゲーション">
        <a href="#/">トップ</a>
        <a href="#/regions">地域別防災</a>
        <a href="#/shelters">避難所検索</a>
        <a href="#/hazard">ハザード情報</a>
        <a href="#/disasters">災害情報</a>
        <a href="#/checklist">チェックリスト</a>
        <a href="#/stock">備蓄管理</a>
        <a href="#/diagnosis">防災診断</a>
        <a href="#/plan">避難計画</a>
        <a href="#/family">家族安否確認</a>
        <a href="#/support">支援・復旧</a>
        <a href="#/pet">ペット防災</a>
        <a href="#/offline">オフライン</a>
        <a href="#/data">実データ</a>
        <a href="#/sources">情報源・取得状況</a>
        <a href="#/about">安全原則</a>
      </nav>
    </div>
  </header>
  <main id="page-root" class="site-main" tabindex="-1"></main>
  <footer class="site-footer">
    <p>JAPAN SAFETY NETWORK — 全国防災・生活安全情報ネットワーク</p>
    <p>本サイトは公的機関の避難指示・避難情報を代替しません。自治体・消防・警察などの公的な案内に従ってください。</p>
    <p>開発・運用は完全無料です。</p>
  </footer>`;
const rootElement = app.querySelector<HTMLElement>('#page-root');
if (!rootElement) throw new Error('#page-root が見つかりません');
const root: HTMLElement = rootElement;
app.querySelector<HTMLAnchorElement>('.skip-link')?.addEventListener('click', (event) => {
  event.preventDefault();
  root.focus();
  root.scrollIntoView();
});

function notice(): HTMLElement {
  return el('p', 'lead', '避難の判断は自治体など公的機関の案内に従ってください。本サイトの情報は公式発表へのアクセスを支援する補助情報です。開設状況など確認できない情報は「未確認」と表示します。');
}

function verifiedCard(title: string, body: string, sourceName: string, url: string, confirmedDate = '2026-12-20'): HTMLElement {
  const card = el('article', 'card');
  const link = el('a', 'button secondary', '公式ページを開く');
  link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
  card.append(el('h3', '', title), el('p', '', body),
    el('p', 'meta', `出典：${sourceName}／確認日：${confirmedDate}／確認状態：公式情報で確認`), link);
  return card;
}

function renderHome(): void {
  const page = el('section', '');
  page.append(el('h1', '', '日本全国の防災・生活安全情報'), notice());
  const grid = el('div', 'card-grid');
  const cards: Array<[string, string, string]> = [
    ['地域別防災', '47都道府県から地域の防災情報を確認', '#/regions'],
    ['避難所検索', '指定緊急避難場所・指定避難所の公式データへ', '#/shelters'],
    ['ハザード情報', '洪水・土砂災害・津波などのリスク確認', '#/hazard'],
    ['災害情報', '気象庁など公的機関の公式発表', '#/disasters'],
    ['行動チェックリスト', '災害に備えて確認すべき項目', '#/checklist'],
    ['備蓄管理', '家庭の備蓄品と賞味期限を管理（このブラウザ内）', '#/stock'],
    ['AI防災診断', '防災準備状況をチェック（一般的な助言）', '#/diagnosis'],
    ['避難計画', '集合場所・連絡方法・持ち出し品を記録', '#/plan'],
    ['家族安否確認', '災害用伝言ダイヤル171・web171の公式手順', '#/family'],
    ['オフライン・バックアップ', '保存済み情報の確認と書き出し・読み込み', '#/offline'],
    ['支援・復旧', '罹災証明・支援金・ボランティア・復旧情報の公式確認先', '#/support'],
    ['ペット防災', '同行避難と同伴避難の違いと準備', '#/pet'],
    ['実データ', '公式統計・アメダス観測所・施設データ（出典付き）', '#/data'],
    ['情報源・取得状況', '公的情報源と確認状態の一覧', '#/sources'],
    ['安全原則', '未確認表示と公的情報優先の運用方針', '#/about'],
  ];
  for (const [title, text, href] of cards) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '開く');
    link.href = href;
    card.append(el('h3', '', title), el('p', '', text), link);
    grid.append(card);
  }
  page.append(grid);
  root.replaceChildren(page);
}

function renderRegions(): void {
  const page = el('section', '');
  page.append(el('h1', '', '地域別防災ページ'), notice());
  const search = el('input', 'input');
  search.placeholder = '都道府県名で検索';
  search.setAttribute('aria-label', '都道府県名で検索');
  const list = el('div', 'card-grid');
  const draw = () => {
    list.replaceChildren();
    for (const pref of PREFECTURES.filter((p) => p.includes(search.value.trim()))) {
      const card = el('article', 'card');
      const hazard = el('a', 'button secondary', 'ハザードマップ');
      hazard.href = 'https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/index.html';
      hazard.target = '_blank'; hazard.rel = 'noopener noreferrer';
      const shelter = el('a', 'button secondary', '避難所データ');
      shelter.href = 'https://hinanmap.gsi.go.jp/index.html';
      shelter.target = '_blank'; shelter.rel = 'noopener noreferrer';
      const jma = el('a', 'button secondary', '気象庁防災情報');
      jma.href = 'https://www.jma.go.jp/bosai/';
      jma.target = '_blank'; jma.rel = 'noopener noreferrer';
      card.append(el('h3', '', pref),
        el('p', '', `${pref}の災害リスクは重ねるハザードマップ（洪水・土砂災害・高潮・津波）、指定緊急避難場所・指定避難所は国土地理院データ、警報・注意報は気象庁防災情報で確認できます。避難所の現在の開設状況は自治体の公式発表が正のため、本サイトでは表示しません。`),
        el('p', 'meta', '出典：国土地理院・気象庁／確認日：2026-12-20／確認状態：公式情報で確認'),
        hazard, shelter, jma);
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当する都道府県がありません。'));
  };
  search.addEventListener('input', draw);
  draw();
  page.append(search, list);
  root.replaceChildren(page);
}

function sourceCards(filter?: string): HTMLElement {
  const grid = el('div', 'card-grid');
  for (const source of SOURCES.filter((s) => !filter || s.name.includes(filter))) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '公式ページを開く');
    link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    card.append(el('h3', '', source.name), el('p', '', `発表機関：${source.org}`), el('p', '', source.note), el('p', 'meta', '信頼区分：A（公的機関の公式発表）／確認日：2026-12-20／確認状態：公式情報で確認'), link);
    grid.append(card);
  }
  return grid;
}

function renderShelters(): void {
  const page = el('section', '');
  page.append(el('h1', '', '避難所検索'), notice(),
    el('p', '', '指定緊急避難場所（災害から命を守るために緊急に避難する場所）と指定避難所（避難生活を送る施設）は区別されます。施設が登録されていることと、現在開設されていることは別です。'),
    verifiedCard('指定緊急避難場所・指定避難所データで確認できること',
      '災害対策基本法第49条の4・第49条の7に基づき市町村長が指定した施設を、各市町村が登録した公式データです。施設名・住所・対応災害種別（洪水、崖崩れ・土石流・地滑り、高潮、地震、津波、大規模な火事、内水氾濫、火山現象）・緯度経度が都道府県別・市町村別に公開されています。最新でない場合や未掲載の場合があるため、最新かつ詳細の状況は当該市町村に確認してください。現在の開設状況はこのデータには含まれません。',
      '国土地理院「指定緊急避難場所・指定避難所データ」', 'https://hinanmap.gsi.go.jp/index.html'),
    sourceCards('避難'));
  root.replaceChildren(page);
}

function renderHazard(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'ハザード情報'), notice(),
    el('p', '', '危険区域の表示がないことは安全の証明ではありません。最新かつ詳細な情報は各市町村のハザードマップを確認してください。'),
    verifiedCard('重ねるハザードマップで確認できること',
      '洪水浸水想定区域、土砂災害警戒区域等、津波浸水想定、高潮浸水想定区域、ため池決壊による浸水想定区域などの災害リスク情報を、全国どこでも1つの地図上に重ねて閲覧できます。住所検索もでき、指定緊急避難場所も表示されます。市町村作成のハザードマップ（わがまちハザードマップ）と併せて利用することで最新の情報を確認できます。',
      '国土交通省・国土地理院「ハザードマップポータルサイト」', 'https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/index.html'),
    verifiedCard('気象庁防災情報で確認できること',
      '気象警報・注意報、キキクル（土砂災害・浸水害・洪水害の危険度を地図上で表示）、台風情報、地震・津波情報などが公式に発表されています。避難の判断材料として、自治体の避難情報と併せて確認してください。',
      '気象庁「防災情報」', 'https://www.jma.go.jp/bosai/'),
    sourceCards('ハザード'));
  root.replaceChildren(page);
}

interface JmaEntry { id: string; title: string; author: string; content: string; updated: Date | null; link: string; label: string }

function ageLabel(date: Date | null): string {
  if (!date) return '発表日時未取得';
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return '1分未満前';
  if (minutes < 60) return `${minutes}分前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}時間前`;
  return `${Math.floor(hours / 24)}日前`;
}

function renderDisasters(): void {
  const page = el('section', '');
  const status = el('p', 'meta', '気象庁防災情報XMLフィードを取得中です…');
  status.setAttribute('aria-live', 'polite');
  const list = el('div', 'card-grid');
  const search = el('input', 'input');
  search.placeholder = 'キーワード・発表機関で検索（例：長野、地震）';
  search.setAttribute('aria-label', '災害情報をキーワード・発表機関で検索');
  const labelSel = el('select', 'input');
  labelSel.setAttribute('aria-label', '分類で絞り込み');
  for (const option of ['すべての分類', '随時（警報・注意報など）', '地震・火山', '定時（天気予報など）', 'その他（潮位情報など）']) {
    const opt = el('option', '', option);
    opt.value = option === 'すべての分類' ? '' : option;
    labelSel.append(opt);
  }
  const prefSel = el('select', 'input');
  prefSel.setAttribute('aria-label', '都道府県で絞り込み');
  const allPref = el('option', '', 'すべての都道府県'); allPref.value = ''; prefSel.append(allPref);
  for (const pref of PREFECTURES) { const opt = el('option', '', pref); opt.value = pref; prefSel.append(opt); }
  const unreadLabel = el('label', 'row');
  const unreadOnly = el('input', '');
  unreadOnly.type = 'checkbox';
  unreadLabel.append(unreadOnly, el('span', '', '新着のみ表示'));
  const reload = el('button', 'button secondary', '再取得する');
  reload.type = 'button';
  const controls = el('div', 'row');
  controls.append(search, labelSel, prefSel, unreadLabel, reload);
  page.append(el('h1', '', '災害情報センター'), notice(),
    el('p', '', '気象庁が発表した最新の防災情報（随時・地震火山・定時・その他）を表示します。タイトル・概要は公式電文の記載を編集せずに表示し、公式電文へのリンクを付けます。前回表示時に無かった発表には「新着」と表示します（このブラウザ内に記録）。取得に失敗した場合は「未取得」と表示します。'),
    controls, status, list, sourceCards());
  root.replaceChildren(page);

  const seenKey = 'japan-safety-network:jma-seen';
  let previousSeen = new Set<string>();
  try { previousSeen = new Set(JSON.parse(localStorage.getItem(seenKey) ?? '[]') as string[]); } catch { previousSeen = new Set(); }
  const isFirstVisit = previousSeen.size === 0;
  let entries: JmaEntry[] = [];
  let feedNotes: string[] = [];
  let fetchedAt = '';

  const draw = () => {
    const q = search.value.trim();
    const prefShort = prefSel.value.replace(/(都|道|府|県)$/, '');
    const shown = entries.filter((entry) =>
      (!prefSel.value || entry.title.includes(prefSel.value) || entry.title.includes(prefShort) || entry.author.includes(prefShort) || entry.content.includes(prefSel.value) || entry.content.includes(prefShort)) &&
      (!labelSel.value || entry.label === labelSel.value) &&
      (!unreadOnly.checked || (!isFirstVisit && !previousSeen.has(entry.id))) &&
      (!q || entry.title.includes(q) || entry.author.includes(q) || entry.content.includes(q)));
    list.replaceChildren(...shown.map((entry) => {
      const isNew = !isFirstVisit && !previousSeen.has(entry.id);
      const card = el('article', 'card');
      const updated = entry.updated
        ? `${entry.updated.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })}（日本時間・${ageLabel(entry.updated)}）`
        : '未取得';
      card.append(el('h3', '', `${isNew ? '【新着】' : ''}${entry.title}`),
        el('p', '', `分類：${entry.label}／発表機関：${entry.author || '未取得'}`));
      if (entry.content) card.append(el('p', '', entry.content));
      card.append(el('p', 'meta', `更新日時：${updated}／信頼区分：A（公的機関の公式発表）／出典：気象庁ホームページ`));
      if (entry.updated && Date.now() - entry.updated.getTime() > 6 * 3600000) {
        card.append(el('p', 'meta', 'この発表は6時間以上前のものです。最新の状況は気象庁・自治体の公式発表を確認してください。'));
      }
      if (entry.link) {
        const a = el('a', 'button secondary', '公式電文を開く');
        a.href = entry.link; a.target = '_blank'; a.rel = 'noopener noreferrer';
        card.append(a);
      }
      return card;
    }));
    if (!shown.length && entries.length) list.append(el('p', '', '条件に合う発表がありません。検索条件を変えてください。'));
    status.textContent = `取得日時：${fetchedAt || '未取得'}／表示件数：${shown.length}件（取得${entries.length}件、各フィード最大50件）${feedNotes.length ? `／${feedNotes.join('、')}` : ''}`;
  };
  search.addEventListener('input', draw);
  labelSel.addEventListener('change', draw);
  prefSel.addEventListener('change', draw);
  unreadOnly.addEventListener('change', draw);

  const load = async () => {
    status.textContent = '気象庁防災情報XMLフィードを取得中です…';
    entries = [];
    feedNotes = [];
    const feeds: Array<[string, string]> = [
      ['随時（警報・注意報など）', 'https://www.data.jma.go.jp/developer/xml/feed/extra.xml'],
      ['地震・火山', 'https://www.data.jma.go.jp/developer/xml/feed/eqvol.xml'],
      ['定時（天気予報など）', 'https://www.data.jma.go.jp/developer/xml/feed/regular.xml'],
      ['その他（潮位情報など）', 'https://www.data.jma.go.jp/developer/xml/feed/other.xml'],
    ];
    for (const [label, url] of feeds) {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(String(response.status));
        const xml = new DOMParser().parseFromString(await response.text(), 'text/xml');
        const seen = new Set<string>();
        let count = 0;
        for (const entry of Array.from(xml.getElementsByTagName('entry'))) {
          const title = entry.getElementsByTagName('title')[0]?.textContent?.trim() ?? '（タイトル未取得）';
          const author = entry.getElementsByTagName('author')[0]?.getElementsByTagName('name')[0]?.textContent?.trim() ?? '';
          const content = entry.getElementsByTagName('content')[0]?.textContent?.trim() ?? '';
          const updatedRaw = entry.getElementsByTagName('updated')[0]?.textContent ?? '';
          const updatedDate = updatedRaw ? new Date(updatedRaw) : null;
          const link = entry.getElementsByTagName('link')[0]?.getAttribute('href') ?? '';
          const id = entry.getElementsByTagName('id')[0]?.textContent?.trim() || `${title}|${updatedRaw}|${author}`;
          if (seen.has(id)) continue;
          seen.add(id);
          entries.push({ id, title, author, content, link, label,
            updated: updatedDate && !Number.isNaN(updatedDate.getTime()) ? updatedDate : null });
          count += 1;
          if (count >= 50) break;
        }
        feedNotes.push(`${label}：${count}件取得`);
      } catch {
        feedNotes.push(`${label}：未取得（気象庁の公式ページを確認してください）`);
      }
    }
    entries.sort((a, b) => (b.updated?.getTime() ?? 0) - (a.updated?.getTime() ?? 0));
    fetchedAt = new Date().toLocaleString('ja-JP');
    draw();
    try {
      const merged = [...new Set([...entries.map((e) => e.id), ...previousSeen])].slice(0, 500);
      localStorage.setItem(seenKey, JSON.stringify(merged));
    } catch { /* 保存できない環境では新着表示なしで続行 */ }
  };
  reload.addEventListener('click', () => { void load(); });
  void load();
}

function renderChecklist(): void {
  const page = el('section', '');
  page.append(el('h1', '', '災害時行動チェックリスト'), notice());
  const key = 'japan-safety-network:checklist';
  let checked: string[] = [];
  try { checked = JSON.parse(localStorage.getItem(key) ?? '[]') as string[]; } catch { checked = []; }
  const groups: Array<[string, string[]]> = [
    ['家族・連絡', ['家族の連絡方法を確認', '171・web171の使い方を家族で確認', '携帯電話の災害用伝言板の開き方を確認', '家族の服薬・通院情報をメモ']],
    ['避難・集合', ['避難場所・集合場所の確認', '集合場所までの道を実際に確認（通行可否は災害時に公式情報を確認）', '公的情報源の確認']],
    ['持ち出し・備蓄', ['非常持ち出し品の確認', '常備薬など必要品の確認', '水・食料を家族人数分×3日分以上用意', 'トイレ用品・衛生用品の備蓄', '備蓄品の賞味期限の確認', '現金・身分証のコピーを用意']],
    ['住まい・電源', ['家具の固定・落下防止の確認', 'スマートフォンの充電', 'モバイルバッテリーの充電', '懐中電灯・電池の確認']],
  ];
  const items = groups.flatMap(([, list]) => list);
  const progress = el('p', 'meta', '');
  progress.setAttribute('aria-live', 'polite');
  const drawProgress = () => {
    const done = items.filter((item) => checked.includes(item)).length;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;
    progress.textContent = `進捗：${done}／${items.length}項目を確認済み（${pct}%）`;
  };
  const card = el('div', 'card');
  for (const [groupName, list] of groups) {
    card.append(el('h2', '', groupName));
    for (const item of list) {
      const label = el('label', 'row');
      const box = el('input', '');
      box.type = 'checkbox';
      box.checked = checked.includes(item);
      box.addEventListener('change', () => {
        checked = box.checked ? [...checked, item] : checked.filter((x) => x !== item);
        localStorage.setItem(key, JSON.stringify(checked));
        drawProgress();
      });
      label.append(box, el('span', '', item));
      card.append(label);
    }
  }
  drawProgress();
  const reset = el('button', 'button secondary', 'チェックをすべて外す');
  reset.type = 'button';
  reset.addEventListener('click', () => {
    if (!window.confirm('チェックリストの確認済みをすべて外しますか？')) return;
    checked = [];
    localStorage.setItem(key, JSON.stringify(checked));
    renderChecklist();
  });
  const printBtn = el('button', 'button secondary', 'チェックリストを印刷する');
  printBtn.type = 'button';
  printBtn.addEventListener('click', () => window.print());
  page.append(progress, card, reset, printBtn, el('p', 'meta', 'チェック状態はこのブラウザ内に保存されます。災害の種類によって行動は異なるため、公式の防災ガイドも確認してください。'));
  root.replaceChildren(page);
}

interface StockItem { name: string; quantity: string; expiration: string; category?: string }
const STOCK_CATEGORIES = ['水・食料', '衛生・トイレ', '電源・照明', '医薬品・ケア', 'その他'];
function renderStock(): void {
  const page = el('section', '');
  page.append(el('h1', '', '防災備蓄管理'), notice());
  const key = 'japan-safety-network:stock';
  let items: StockItem[] = [];
  try { items = JSON.parse(localStorage.getItem(key) ?? '[]') as StockItem[]; } catch { items = []; }
  const save = () => localStorage.setItem(key, JSON.stringify(items));
  const card = el('div', 'card');
  const filterRow = el('div', 'row');
  const catFilter = el('select', 'input');
  catFilter.setAttribute('aria-label', '分類で絞り込み');
  const allOpt = el('option', '', 'すべての分類'); allOpt.value = ''; catFilter.append(allOpt);
  for (const c of STOCK_CATEGORIES) { const o = el('option', '', c); o.value = c; catFilter.append(o); }
  const stockSearch = el('input', 'input');
  stockSearch.placeholder = '備蓄品名で検索';
  stockSearch.setAttribute('aria-label', '備蓄品名で検索');
  const csvBtn = el('button', 'button secondary', '備蓄一覧をCSVで保存');
  csvBtn.type = 'button';
  csvBtn.addEventListener('click', () => {
    const esc = (v: string) => `"${v.replaceAll('"', '""')}"`;
    const lines = ['備蓄品名,分類,数量,賞味・使用期限'];
    for (const i of items) lines.push([i.name, i.category || 'その他', i.quantity, i.expiration].map(esc).join(','));
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv' });
    const a = el('a', ''); a.href = URL.createObjectURL(blob); a.download = 'safety-stock.csv'; a.click(); URL.revokeObjectURL(a.href);
  });
  filterRow.append(catFilter, stockSearch, csvBtn);

  const form = el('form', 'row');
  const name = el('input', 'input'); name.required = true; name.placeholder = '備蓄品名（例：飲料水）';
  name.setAttribute('aria-label', '備蓄品名');
  const category = el('select', 'input');
  category.setAttribute('aria-label', '分類');
  for (const c of STOCK_CATEGORIES) { const o = el('option', '', c); o.value = c; category.append(o); }
  const quantity = el('input', 'input'); quantity.placeholder = '数量（例：2L×6本）';
  quantity.setAttribute('aria-label', '数量');
  const expiration = el('input', 'input'); expiration.type = 'date'; expiration.setAttribute('aria-label', '賞味・使用期限');
  const add = el('button', 'button secondary', '追加'); add.type = 'submit';
  const cancelEdit = el('button', 'button secondary', '編集をやめる'); cancelEdit.type = 'button'; cancelEdit.hidden = true;
  form.append(name, category, quantity, expiration, add, cancelEdit);
  let editing: StockItem | null = null;
  const endEdit = () => { editing = null; add.textContent = '追加'; cancelEdit.hidden = true; form.reset(); };
  cancelEdit.addEventListener('click', endEdit);

  const draw = () => {
    card.replaceChildren();
    items.sort((a, b) => (a.expiration || '9999-12-31').localeCompare(b.expiration || '9999-12-31'));
    if (!items.length) card.append(el('p', '', '備蓄品はまだ登録されていません。'));
    else {
      const expired = items.filter((i) => i.expiration && Math.ceil((new Date(i.expiration).getTime() - Date.now()) / 86400000) < 0).length;
      const soon = items.filter((i) => {
        if (!i.expiration) return false;
        const days = Math.ceil((new Date(i.expiration).getTime() - Date.now()) / 86400000);
        return days >= 0 && days <= 30;
      }).length;
      const noExpiry = items.filter((i) => !i.expiration).length;
      const byCat = STOCK_CATEGORIES.map((c) => `${c}：${items.filter((i) => (i.category || 'その他') === c).length}件`).join('／');
      card.append(el('p', 'meta', `登録${items.length}件（期限の近い順）／期限切れ：${expired}件／期限まで30日以内：${soon}件／期限未入力：${noExpiry}件`),
        el('p', 'meta', `分類別：${byCat}`));
    }
    const q = stockSearch.value.trim();
    const shown = items.filter((i) => (!catFilter.value || (i.category || 'その他') === catFilter.value) && (!q || i.name.includes(q)));
    if (items.length && !shown.length) card.append(el('p', '', '条件に合う備蓄品がありません。'));
    for (const item of shown) {
      const row = el('div', 'row task-row');
      const edit = el('button', 'button secondary', '編集');
      edit.type = 'button';
      edit.addEventListener('click', () => {
        editing = item;
        name.value = item.name; category.value = item.category || 'その他';
        quantity.value = item.quantity; expiration.value = item.expiration;
        add.textContent = '変更を保存'; cancelEdit.hidden = false; name.focus();
      });
      const del = el('button', 'button secondary', '削除');
      del.type = 'button';
      del.addEventListener('click', () => {
        if (!window.confirm(`「${item.name}」を削除しますか？`)) return;
        if (editing === item) endEdit();
        items = items.filter((x) => x !== item);
        save();
        draw();
      });
      const days = item.expiration ? Math.ceil((new Date(item.expiration).getTime() - Date.now()) / 86400000) : null;
      const expiryNote = days === null ? '' : days < 0 ? '（期限切れ）' : days <= 30 ? `（期限まであと${days}日）` : '';
      const label = el('span', days !== null && days < 0 ? 'stock-expired' : '',
        `${item.name}／分類：${item.category || 'その他'}／数量：${item.quantity || '未入力'}／賞味・使用期限：${item.expiration || '未入力'}${expiryNote}`);
      row.append(label, edit, del);
      card.append(row);
    }
  };
  catFilter.addEventListener('change', draw);
  stockSearch.addEventListener('input', draw);
  draw();
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value: StockItem = { name: name.value.trim(), category: category.value, quantity: quantity.value.trim(), expiration: expiration.value };
    if (!value.name) return;
    if (editing) Object.assign(editing, value);
    else items.push(value);
    save();
    endEdit();
    draw();
  });
  page.append(filterRow, card, form, el('p', 'meta', '備蓄情報はこのブラウザ内に保存されます。必要量は家庭状況や公的な防災ガイドを参考にしてください。CSVには家庭の備蓄情報が含まれるため、安全な場所に保管してください。'));
  root.replaceChildren(page);
}

function renderSources(): void {
  const page = el('section', '');
  page.append(el('h1', '', '情報源・データ取得状況'), notice(),
    el('p', '', '情報源の優先順位：気象庁、国土交通省、内閣府・防災関連機関、消防庁、都道府県、市区町村、公共交通機関・道路管理者、ライフライン事業者。各情報源の内容は2026-12-20に公式ページで確認し、確認状態を表示しています。災害情報センターでは気象庁防災情報XMLフィードを実際に取得して表示します。'),
    sourceCards());
  root.replaceChildren(page);
}

function renderAbout(): void {
  const page = el('section', '');
  page.append(el('h1', '', '安全原則・運用方針'),
    el('p', 'lead', '公的情報を最優先し、AIが避難指示・開設状況・安全な避難経路などを生成することはありません。確認できない情報は「未確認」「情報なし」「更新待ち」と表示します。'),
    el('p', '', 'すべての災害関連情報に情報源・発表日時・取得日時を表示する設計です。古い情報を最新情報のように表示しません。'),
    el('p', '', '本システムは自治体や公的機関による避難指示・避難情報を代替しません。地図上で安全を保証する表現は使用しません。'),
    el('p', '', '開発・運用は完全無料です。有料API・従量課金・自動チャージ・クレジットカード登録必須のサービスは採用しません。無料枠を超えた場合は処理を停止します。'));
  root.replaceChildren(page);
}

function renderDiagnosis(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'AI防災診断'), notice(),
    el('p', '', '入力内容をもとに防災準備の不足を整理します。一般的な助言であり、公式な安全判断を代行しません。地域の災害リスクは公的ハザードマップで確認してください。'));
  const form = el('form', 'form');
  const fields: Array<[string, string[]]> = [
    ['家族人数', ['1人', '2人', '3人', '4人以上']],
    ['子どもの有無', ['なし', 'あり']],
    ['高齢者の有無', ['なし', 'あり']],
    ['ペットの有無', ['なし', 'あり']],
    ['備蓄品の状況', ['十分にある', '少しある', 'ほとんどない']],
    ['避難先の確認状況', ['確認済み', '未確認']],
    ['防災用品の準備状況', ['準備済み', '一部のみ', '未準備']],
  ];
  const inputs = new Map<string, HTMLSelectElement>();
  for (const [label, options] of fields) {
    const select = el('select', 'input');
    for (const option of options) { const opt = el('option', '', option); opt.value = option; select.append(opt); }
    inputs.set(label, select);
    const field = el('label', 'field');
    field.append(el('span', '', label), select);
    form.append(field);
  }
  const run = el('button', 'button', '診断する'); run.type = 'submit';
  const result = el('div', 'card');
  form.append(run);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const advice: string[] = [];
    if (inputs.get('備蓄品の状況')?.value !== '十分にある') advice.push('飲料水・食料・生活用品の備蓄を増やし、備蓄管理で期限を記録してください。');
    if (inputs.get('避難先の確認状況')?.value === '未確認') advice.push('避難先候補と集合場所を家族で確認し、避難計画に記録してください。');
    if (inputs.get('防災用品の準備状況')?.value !== '準備済み') advice.push('非常持ち出し品、電池・電源、衛生用品を準備してください。');
    if (inputs.get('子どもの有無')?.value === 'あり') advice.push('子ども向けの食料・衛生用品と、学校等との連絡方法を確認してください。');
    if (inputs.get('高齢者の有無')?.value === 'あり') advice.push('常備薬と、移動支援の方法を事前に確認してください。');
    if (inputs.get('ペットの有無')?.value === 'あり') advice.push('ペット同伴可否は施設の公式情報を確認し、ペット用品を持ち出しリストに入れてください。');
    if (!advice.length) advice.push('基本的な準備が進んでいます。定期的に備蓄期限と避難計画を見直してください。');
    result.replaceChildren(el('h3', '', '改善項目の提案'), ...advice.map((a) => el('p', '', `・${a}`)),
      el('p', 'meta', '地域の公的ハザード情報はハザード情報ページから確認してください。'));
  });
  page.append(form, result);
  root.replaceChildren(page);
}

function renderPlan(): void {
  const page = el('section', '');
  page.append(el('h1', '', '避難計画・防災訓練'), notice(),
    el('p', '', '家族の集合場所・連絡方法・避難先候補・持ち出し品を記録します。避難経路は候補であり、安全を保証しません。このブラウザ内に保存されます。'));
  const key = 'japan-safety-network:plan';
  let plan: Record<string, string> = {};
  try { plan = JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, string>; } catch { plan = {}; }
  const form = el('form', 'form');
  const inputs = new Map<string, HTMLInputElement>();
  for (const label of ['集合場所', '連絡方法', '避難先候補', '持ち出し品リスト', '防災訓練の記録']) {
    const input = el('input', 'input');
    input.value = plan[label] ?? '';
    input.placeholder = label;
    inputs.set(label, input);
    const field = el('label', 'field');
    field.append(el('span', '', label), input);
    form.append(field);
  }
  const save = el('button', 'button', '保存する'); save.type = 'submit';
  const message = el('p', 'meta', plan['更新日時'] ? `最終更新日時：${plan['更新日時']}` : '');
  form.append(save, message);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    for (const [label, input] of inputs) next[label] = input.value;
    next['更新日時'] = new Date().toLocaleString('ja-JP');
    localStorage.setItem(key, JSON.stringify(next));
    message.textContent = `保存しました。最終更新日時：${next['更新日時']}`;
  });
  const printBtn = el('button', 'button secondary', '避難計画を印刷する');
  printBtn.type = 'button';
  printBtn.addEventListener('click', () => window.print());
  page.append(form, printBtn, el('p', 'meta', '印刷した避難計画は、通信が使えない場合の備えとして家族で共有できる場所に保管してください。個人情報が含まれる場合は保管場所に注意してください。'));
  root.replaceChildren(page);
}

function renderSupport(): void {
  const page = el('section', '');
  page.append(el('h1', '', '被災者支援・ボランティア・復旧情報'), notice(),
    verifiedCard('罹災証明書',
      '災害により被災した住家等について被害の程度を証明するもので、市町村が交付します。被災者生活再建支援金の支給や住宅の応急修理、義援金の配分などの支援措置の判断材料として広く活用されます。申請先はお住まいの市町村です。',
      '内閣府「災害に係る住家の被害認定」等', 'https://www.bousai.go.jp/'),
    verifiedCard('被災者生活再建支援金',
      '申請窓口は市町村です。基礎支援金の申請期間は災害発生日から13月以内、加算支援金は37月以内です。基礎支援金には罹災証明書・住民票等、加算支援金には住宅の購入・賃借等の契約書等が必要です。対象となる災害・世帯の要件は公式概要で確認してください。',
      '内閣府「被災者生活再建支援制度の概要」', 'https://www.bousai.go.jp/taisaku/seikatsusaiken/pdf/140612gaiyou.pdf'),
    verifiedCard('災害ボランティアの募集状況',
      '災害ボランティアセンターの募集状況（募集の範囲や参加方法）は、全国社会福祉協議会のホームページで案内されています。活動にあたっての留意点も同ホームページでお知らせされています。参加前に募集範囲・参加方法・留意点を確認してください。',
      '厚生労働省「災害ボランティア」', 'https://www.mhlw.go.jp/stf/newpage_07665.html'),
    verifiedCard('復旧状況の確認先',
      '電気・水道・ガス・通信・鉄道・バス・道路などの復旧状況は、各事業者・自治体が公式に発表します。復旧見込みは作業の進み方で変わるため、発表日時と併せて各事業者・自治体の公式発表を確認してください。本サイトでは事業者ごとの復旧見込みを転載しません（古い見込みを最新として表示しないため）。',
      '内閣府「防災情報」', 'https://www.bousai.go.jp/'),
    sourceCards());
  root.replaceChildren(page);
}

function renderPet(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'ペット防災情報'), notice(),
    verifiedCard('同行避難と同伴避難の違い',
      '環境省ガイドラインでは「同行避難」は災害発生時に飼い主がペットを同行し指定緊急避難場所等まで避難すること（避難行動）を指し、避難所で飼い主とペットが同室で過ごすことを意味しません。「同伴避難」は避難所でペットを飼養管理する状態を指しますが、飼養環境は避難所等によって異なります。飼い主の責任によるペットとの同行避難が基本とされています。',
      '環境省「人とペットの災害対策ガイドライン」', 'https://www.env.go.jp/nature/dobutsu/aigo/2_data/pamph/h3002/2-sousetsu.pdf'),
    el('p', '', '避難所ごとのペット受入れ可否・飼養場所は自治体・施設ごとに異なるため、お住まいの自治体の公式案内で確認してください。'),
    el('p', '', '準備: ペットフード・水、リード、ケージ、排泄用品、ワクチン記録、迷子札・マイクロチップ等の所有者明示を持ち出しリストに入れてください。'));
  root.replaceChildren(page);
}

function renderFamily(): void {
  const page = el('section', '');
  page.append(el('h1', '', '家族安否確認'), notice(),
    el('p', 'lead', '安否情報そのものは本サイトでは収集・保存・公開しません。公的な災害用伝言サービス（171・web171・携帯電話各社の災害用伝言板）を使ってください。提供の開始や提供条件は、テレビ・ラジオ・インターネット等で告知されます。'),
    verifiedCard('災害用伝言ダイヤル（171）の手順',
      '171をダイヤルし、ガイダンスに従って録音は「1」、再生は「2」をダイヤルします（暗証番号を付けることもできます）。次に連絡をとりたい方の電話番号を、市外局番からダイヤルして伝言を録音・再生します。1伝言は30秒以内で、伝言の録音・再生は被災地の方の電話番号宛に行う必要があります。',
      '総務省「災害用伝言サービス」', 'https://www.soumu.go.jp/menu_seisaku/ictseisaku/net_anzen/hijyo/dengon.html', '2026-12-22'),
    verifiedCard('災害用伝言板（web171）の手順',
      'パソコン・スマートフォン等から https://www.web171.jp/ にアクセスし、連絡をとりたい方の固定電話番号や携帯電話番号を入力して、安否情報（文字、1伝言あたり全角100文字まで）を登録・確認できます。事前に設定することで閲覧者を限定でき、利用者登録をすると登録内容をメールまたは電話（人工音声）で自動通知できます。利用料は無料です（インターネット接続費用等は別途）。171と連携し、相互に確認できます。',
      '総務省「災害用伝言サービス」', 'https://www.web171.jp/', '2026-12-22'),
    verifiedCard('体験利用日と事前の決めごと',
      '体験利用日は毎月1日・15日、正月三が日（1月1日〜3日）、防災とボランティア週間（1月15日〜21日）、防災週間（8月30日〜9月5日）です。家族で、どの電話番号宛に伝言を残すか、集合場所、連絡が取れない場合の行動を事前に決め、体験利用日に使い方を確認してください。決めた内容は避難計画（このブラウザ内）に記録できます。',
      '総務省「災害用伝言サービス」', 'https://www.soumu.go.jp/menu_seisaku/ictseisaku/net_anzen/hijyo/dengon.html', '2026-12-22'));
  const planLink = el('a', 'button secondary', '避難計画を開く'); planLink.href = '#/plan';
  const checkLink = el('a', 'button secondary', 'チェックリストを開く'); checkLink.href = '#/checklist';
  page.append(planLink, checkLink, sourceCards('伝言'));
  root.replaceChildren(page);
}

const BACKUP_KEYS = ['japan-safety-network:checklist', 'japan-safety-network:stock', 'japan-safety-network:plan'] as const;

function renderOffline(): void {
  const page = el('section', '');
  const savedAt = new Date().toLocaleString('ja-JP');
  page.append(el('h1', '', '災害時オフラインモード'), notice(),
    el('p', '', 'このページを開いた時点で、避難計画・チェックリスト・備蓄品はこのブラウザ内に保存されています。通信が利用できない場合でも、保存済みの情報を閲覧できます。'),
    el('p', 'meta', `表示日時：${savedAt}／オフライン状態では最新の開設状況や災害情報を保証しません。古い情報であることに注意してください。共用端末では家族情報の保存に注意してください。`));
  const summary = el('div', 'card');
  const drawSummary = () => {
    let checklistCount = 0;
    let stockCount = 0;
    let planUpdated = '未保存';
    try { checklistCount = (JSON.parse(localStorage.getItem(BACKUP_KEYS[0]) ?? '[]') as string[]).length; } catch { checklistCount = 0; }
    try { stockCount = (JSON.parse(localStorage.getItem(BACKUP_KEYS[1]) ?? '[]') as unknown[]).length; } catch { stockCount = 0; }
    try { planUpdated = (JSON.parse(localStorage.getItem(BACKUP_KEYS[2]) ?? '{}') as Record<string, string>)['更新日時'] ?? '未保存'; } catch { planUpdated = '未保存'; }
    summary.replaceChildren(el('h2', '', '保存済み情報'),
      el('p', '', `チェックリスト確認済み：${checklistCount}項目／備蓄品：${stockCount}件／避難計画の最終更新日時：${planUpdated}`));
  };
  drawSummary();
  const message = el('p', 'meta', '');
  message.setAttribute('aria-live', 'polite');
  const exportBtn = el('button', 'button secondary', 'バックアップを書き出す（JSON）');
  exportBtn.type = 'button';
  exportBtn.addEventListener('click', () => {
    const data: Record<string, unknown> = {};
    for (const key of BACKUP_KEYS) {
      try { data[key] = JSON.parse(localStorage.getItem(key) ?? 'null') as unknown; } catch { data[key] = null; }
    }
    const payload = { format: 'japan-safety-network-backup-v1', exportedAt: new Date().toISOString(), data };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = el('a', '');
    a.href = URL.createObjectURL(blob);
    a.download = 'japan-safety-network-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
    message.textContent = 'バックアップを書き出しました。家族情報が含まれる場合があるため、安全な場所に保管してください。本サイトへ送信はされません。';
  });
  const importLabel = el('label', 'field');
  const importInput = el('input', 'input');
  importInput.type = 'file';
  importInput.accept = 'application/json,.json';
  importLabel.append(el('span', '', 'バックアップを読み込む（現在の保存内容を置き換えます）'), importInput);
  importInput.addEventListener('change', () => {
    const file = importInput.files?.[0];
    if (!file) return;
    void file.text().then((text) => {
      try {
        const payload = JSON.parse(text) as { format?: string; data?: Record<string, unknown> };
        if (payload.format !== 'japan-safety-network-backup-v1' || !payload.data) throw new Error('format');
        if (!window.confirm('現在のチェックリスト・備蓄品・避難計画を、バックアップの内容で置き換えますか？')) return;
        for (const key of BACKUP_KEYS) {
          if (key in payload.data) localStorage.setItem(key, JSON.stringify(payload.data[key]));
        }
        drawSummary();
        message.textContent = 'バックアップを読み込みました。';
      } catch {
        message.textContent = '読み込みできませんでした。このサイトのバックアップJSONを選んでください。';
      } finally {
        importInput.value = '';
      }
    });
  });
  const planLink = el('a', 'button secondary', '避難計画を開く'); planLink.href = '#/plan';
  const checkLink = el('a', 'button secondary', 'チェックリストを開く'); checkLink.href = '#/checklist';
  const stockLink = el('a', 'button secondary', '備蓄管理を開く'); stockLink.href = '#/stock';
  page.append(summary, exportBtn, importLabel, message, planLink, checkLink, stockLink);
  root.replaceChildren(page);
}


// ===== 実データ表示（公式統計・公開データ） =====
interface StatsFile { source: string; sourceUrl: string; license: string; retrievedAt: string; note: string; indicators: Array<{indicator:string;code:string;unit:string;years:[number,number]|null}>; rows?: Array<[string,string,number,number,string]>; parts?: string[] }
interface FacilitiesFile { source: string; sourceUrl: string; license: string; retrievedAt: string; note: string; items?: Array<{name:string;category:string;address:string;lat:number;lon:number;website:string}>; parts?: string[] }

async function renderData(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '実データ'), el('p', 'lead', '公式統計と公開データの実データを表示します。出典・取得日・利用条件を明記し、未取得の値は掲載しません。'));
  const statsBox = el('div', 'card');
  const facBox = el('div', 'card');
  const amedasBox = el('div', 'card');
  statsBox.append(el('p', '', '公式統計を読み込んでいます…'));
  facBox.append(el('p', '', '施設データを読み込んでいます…'));
  amedasBox.append(el('p', '', 'アメダス観測所データを読み込んでいます…'));
  page.append(el('h2', '', '都道府県別 公式統計'), statsBox, el('h2', '', '地域気象観測所（アメダス）'), amedasBox, el('h2', '', '施設・事業所データ（公開データ）'), facBox);
  root.replaceChildren(page);

  try {
    const res = await fetch('data/statistics.json');
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as StatsFile;
    if (!data.rows && data.parts) { data.rows = []; for (const part of data.parts) { const pr = await fetch(`data/${part}`); const pj = (await pr.json()) as {rows: Array<[string,string,number,number,string]>}; data.rows.push(...pj.rows); } }
    const statsRows = data.rows ?? [];
    const indSel = el('select', 'input');
    for (const i of data.indicators) { const o = el('option', '', `${i.indicator}（${i.unit}）`); o.value = i.indicator; indSel.append(o); }
    const yearSel = el('select', 'input');
    const search = el('input', 'input'); search.placeholder = '都道府県名で絞り込み';
    const tableBox = el('div', '');
    const drawYears = () => {
      const years = [...new Set(statsRows.filter(r => r[1] === indSel.value).map(r => r[2]))].sort((a,b)=>b-a);
      yearSel.replaceChildren(...years.map(y => { const o = el('option','',`${y}年`); o.value = String(y); return o; }));
    };
    const draw = () => {
      const q = search.value.trim();
      const rows = statsRows.filter(r => r[1] === indSel.value && r[2] === Number(yearSel.value) && (!q || r[0].includes(q)))
        .sort((a,b)=>b[3]-a[3]);
      const table = el('table', 'data-table');
      const head = el('tr','');
      for (const h of ['順位','都道府県','指標','年','値','前年差']) head.append(el('th','',h));
      table.append(head);
      rows.forEach((r, idx) => {
        const tr = el('tr','');
        const prev = statsRows.find(x => x[0] === r[0] && x[1] === r[1] && x[2] === r[2] - 1);
        const diff = prev ? `${r[3] - prev[3] >= 0 ? '+' : ''}${(r[3] - prev[3]).toLocaleString('ja-JP')} ${r[4]}` : 'データなし';
        tr.append(el('td','',String(idx+1)), el('td','',r[0]), el('td','',r[1]), el('td','',String(r[2])), el('td','',`${r[3].toLocaleString('ja-JP')} ${r[4]}`), el('td','',diff));
        table.append(tr);
      });
      const wrap = el('div', 'table-wrap');
      wrap.append(table);
      tableBox.replaceChildren(el('p','meta',`${rows.length}件を表示（全${statsRows.length.toLocaleString('ja-JP')}件）`), wrap);
    };
    indSel.addEventListener('change', () => { drawYears(); draw(); });
    yearSel.addEventListener('change', draw);
    search.addEventListener('input', draw);
    drawYears(); draw();
    const csvBtn = el('button','button secondary','表示中をCSVで保存（出典付き）'); csvBtn.type='button';
    csvBtn.addEventListener('click', () => {
      const q = search.value.trim();
      const rows = statsRows.filter(r => r[1] === indSel.value && r[2] === Number(yearSel.value) && (!q || r[0].includes(q))).sort((a,b)=>b[3]-a[3]);
      const lines = [`# 出典：${data.source}（${data.sourceUrl}）／取得日：${data.retrievedAt}／利用条件：${data.license}`, '都道府県,指標,年,値,単位,前年差'];
      for (const r of rows) { const prev = statsRows.find(x => x[0] === r[0] && x[1] === r[1] && x[2] === r[2] - 1); lines.push([r[0],r[1],r[2],r[3],r[4],prev ? r[3]-prev[3] : ''].join(',')); }
      const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv' });
      const a = el('a',''); a.href = URL.createObjectURL(blob); a.download = 'safety-statistics.csv'; a.click(); URL.revokeObjectURL(a.href);
    });
    const src = el('a','button secondary','出典を開く'); src.href = data.sourceUrl; src.target='_blank'; src.rel='noopener noreferrer';
    statsBox.replaceChildren(
      el('p','meta',`出典：${data.source}／取得日：${data.retrievedAt}／利用条件：${data.license}`),
      el('p','meta', data.note), indSel, yearSel, search, csvBtn, tableBox, src);
  } catch {
    statsBox.replaceChildren(el('p','','公式統計データは未取得です。'));
  }

  try {
    const res = await fetch('data/facilities.json');
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as FacilitiesFile;
    if (!data.items && data.parts) { data.items = []; for (const part of data.parts) { const pr = await fetch(`data/${part}`); const pj = (await pr.json()) as {items: NonNullable<FacilitiesFile['items']>}; data.items.push(...pj.items); } }
    const facItems = data.items ?? [];
    const cats = [...new Set(facItems.map(i => i.category))].sort();
    const catSel = el('select','input');
    const all = el('option','','すべての分類'); all.value=''; catSel.append(all);
    for (const c of cats) { const o = el('option','',c); o.value=c; catSel.append(o); }
    const search = el('input','input'); search.placeholder='名称・住所で検索';
    const list = el('div','card-grid');
    const count = el('p','meta','');
    const draw = () => {
      const q = search.value.trim();
      const items = facItems.filter(i => (!catSel.value || i.category===catSel.value) && (!q || i.name.includes(q) || i.address.includes(q)));
      count.textContent = `${items.length.toLocaleString('ja-JP')}件が該当（全${facItems.length.toLocaleString('ja-JP')}件、先頭100件を表示）`;
      list.replaceChildren(...items.slice(0,100).map(i => {
        const card = el('article','card');
        card.append(el('h3','',i.name), el('p','',`分類：${i.category}`),
          el('p','',`住所：${i.address || '未確認'}`),
          el('p','meta',`位置：${i.lat.toFixed(5)}, ${i.lon.toFixed(5)}`));
        if (i.website) { const a = el('a','button secondary','公式サイト'); a.href=i.website; a.target='_blank'; a.rel='noopener noreferrer'; card.append(a); }
        return card;
      }));
      if (!items.length) list.append(el('p','','該当するデータがありません。'));
    };
    catSel.addEventListener('change', draw);
    search.addEventListener('input', draw);
    draw();
    const src = el('a','button secondary','出典を開く'); src.href=data.sourceUrl; src.target='_blank'; src.rel='noopener noreferrer';
    facBox.replaceChildren(
      el('p','meta',`出典：${data.source}／取得日：${data.retrievedAt}／利用条件：${data.license}`),
      el('p','meta', data.note), catSel, search, count, list, src);
  } catch {
    facBox.replaceChildren(el('p','','施設データは未取得です。'));
  }

  try {
    const res = await fetch('data/amedas.json');
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as { source: string; sourceUrl: string; license: string; retrievedAt: string; note: string; parts?: string[] };
    const items: Array<{code:string;name:string;kana:string;lat:number;lon:number;alt:number|null}> = [];
    for (const part of data.parts ?? []) {
      const pr = await fetch(`data/${part}`);
      const pj = (await pr.json()) as { items: typeof items };
      items.push(...pj.items);
    }
    const search = el('input','input'); search.placeholder='観測所名・読み・番号で検索';
    const list = el('div','card-grid');
    const count = el('p','meta','');
    const draw = () => {
      const q = search.value.trim();
      const hit = items.filter(i => !q || i.name.includes(q) || i.kana.includes(q) || i.code.includes(q));
      count.textContent = `${hit.length.toLocaleString('ja-JP')}件が該当（全${items.length.toLocaleString('ja-JP')}件、先頭100件を表示）`;
      list.replaceChildren(...hit.slice(0,100).map(i => {
        const card = el('article','card');
        card.append(el('h3','',i.name), el('p','',`読み：${i.kana}／観測所番号：${i.code}`),
          el('p','meta',`位置：${i.lat.toFixed(5)}, ${i.lon.toFixed(5)}／標高：${i.alt === null ? 'データなし' : `${i.alt}m`}`));
        return card;
      }));
      if (!hit.length) list.append(el('p','','該当する観測所がありません。'));
    };
    search.addEventListener('input', draw);
    draw();
    const src = el('a','button secondary','出典を開く'); src.href=data.sourceUrl; src.target='_blank'; src.rel='noopener noreferrer';
    amedasBox.replaceChildren(
      el('p','meta',`出典：${data.source}／取得日：${data.retrievedAt}／利用条件：${data.license}`),
      el('p','meta', data.note), search, count, list, src);
  } catch {
    amedasBox.replaceChildren(el('p','','アメダス観測所データは未取得です。'));
  }
}

function route(): void {
  const hash = location.hash;
  for (const link of Array.from(document.querySelectorAll<HTMLAnchorElement>('.site-nav a'))) {
    if (link.getAttribute('href') === (hash || '#/')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (hash.startsWith('#/regions')) renderRegions();
  else if (hash.startsWith('#/shelters')) renderShelters();
  else if (hash.startsWith('#/hazard')) renderHazard();
  else if (hash.startsWith('#/disasters')) renderDisasters();
  else if (hash.startsWith('#/checklist')) renderChecklist();
  else if (hash.startsWith('#/stock')) renderStock();
  else if (hash.startsWith('#/diagnosis')) renderDiagnosis();
  else if (hash.startsWith('#/plan')) renderPlan();
  else if (hash.startsWith('#/family')) renderFamily();
  else if (hash.startsWith('#/support')) renderSupport();
  else if (hash.startsWith('#/pet')) renderPet();
  else if (hash.startsWith('#/offline')) renderOffline();
  else if (hash.startsWith('#/sources')) renderSources();
  else if (hash.startsWith('#/about')) renderAbout();
  else if (hash.startsWith('#/data')) void renderData();
  else renderHome();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
