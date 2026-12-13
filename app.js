(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const content = window.SERA_CONTENT;
  const sprite = window.SeraSprite;
  const room = window.SeraRoom;
  const STORAGE_KEY = 'sera.little-room.v1';
  const actionKeys = ['pet', 'feed', 'loaf', 'sleep', 'stretch', 'fart', 'walk'];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const photos = [
    { src: './assets/sera-loaf.webp', title: '다리까지 꺼낸 식빵', subtitle: '이 정도면 인간을 소파로 인정한 것이다.', alt: '체크무늬 옷을 입은 사람 품에 기대어 한쪽 다리를 쭉 뻗은 세라' },
    { src: './assets/sera-fluff.webp', title: '후면에도 자아가 있음', subtitle: '본인은 엄청나게 진지한 상태.', alt: '나무 바닥 위에서 노릇한 날개를 내리고 하얀 궁둥이와 꼬리를 보여 주는 세라' },
    { src: './assets/sera-fan.webp', title: '부채를 펼친 집주인', subtitle: '솜털 때문에 발표 내용이 잘 안 들립니다.', alt: '꼬리를 부채처럼 크게 펼치고 사람 무릎 앞에 서 있는 세라의 뒷모습' },
    { src: './assets/sera-knee.webp', title: '기어코 지정석 확보', subtitle: '작은 발로 쟁취한 거대한 부동산.', alt: '사람 무릎 위에 올라서서 흰 솜털 궁둥이를 보이는 세라' }
  ];
  const stateNames = { idle: '집주인 재실 중', walk: '식빵 배송 중', pet: '폭신함 검수 중', feed: '간식 검수 중', loaf: '식빵 굽는 중', sleep: '조용히 낮잠 중', stretch: '닭발 꺼내는 중', fart: '아무 일도 없었음', blink: '눈만 깜빡이는 중' };
  const stretchLines = [
    '식빵 옆에서 닭발이 나왔다. 제품은 정상입니다.',
    '쭈욱. 천천히 살아도 다리는 한 번씩 펴야 함.',
    '포장 안에 접이식 다리가 들어 있었습니다.',
    '모찌인 줄 알았는데, 지지대가 있었음.',
    '다리 하나를 꺼냈다. 오늘 할 일을 다 했다.'
  ];
  const modes = { visitor: 'idle', pet: 'pet', feed: 'feed', loaf: 'loaf', sleep: 'sleep', walk: 'walk', fart: 'fart', caretaker: 'stretch' };
  let storageWarned = false;
  const initial = { version: 1, counts: Object.fromEntries(actionKeys.map(key => [key, 0])), cozy: 76, full: 72, unlocked: ['visitor'] };
  function readState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw || raw.version !== 1 || typeof raw !== 'object') return structuredClone(initial);
      const out = structuredClone(initial);
      for (const key of actionKeys) out.counts[key] = Math.min(999999, Math.max(0, Math.floor(Number(raw.counts?.[key]) || 0)));
      out.cozy = Math.min(100, Math.max(0, Number(raw.cozy) || 76));
      out.full = Math.min(100, Math.max(0, Number(raw.full) || 72));
      out.unlocked = [...new Set(['visitor', ...(Array.isArray(raw.unlocked) ? raw.unlocked.filter(id => content.collection.some(item => item.id === id)) : [])])];
      return out;
    } catch { return structuredClone(initial); }
  }
  const game = readState();
  let activeTab = 'room';
  const hourInSeoul = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: 'numeric', hourCycle: 'h23' }).format(new Date()));
  let night = hourInSeoul >= 19 || hourInSeoul < 7;
  let pose = 'idle';
  let poseUntil = 0;
  let poseStarted = 0;
  let lastManual = -10000;
  let lastAuto = performance.now();
  let seraX = 208;
  let targetX = 208;
  let facing = 1;
  let newsIndex = 0;
  let quoteIndex = 0;
  let photoIndex = 0;
  let toastTimer, popTimer, rafId;
  let lastPaint = 0;
  let soundEnabled = false;
  let audioCtx = null;
  const usedLines = {};
  const canvas = $('room-canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  function pick(list, key) {
    if (!list?.length) return '';
    let index = Math.floor(Math.random() * list.length);
    if (list.length > 1 && usedLines[key] === index) index = (index + 1) % list.length;
    usedLines[key] = index;
    return list[index];
  }
  function notify(message) {
    clearTimeout(toastTimer);
    $('toast').textContent = message;
    $('toast').classList.add('visible');
    toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 3400);
  }
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(game)); }
    catch {
      if (!storageWarned) { storageWarned = true; notify('이 브라우저에서는 기록이 이번 방문 동안만 유지돼요.'); }
    }
  }
  function say(message, manual = false) {
    $('sera-speech').textContent = message;
    if (manual) $('announcer').textContent = message;
  }
  function pop(message) {
    clearTimeout(popTimer);
    const el = $('room-pop');
    el.textContent = message;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    popTimer = setTimeout(() => el.classList.remove('show'), 1800);
  }
  function setPose(next, duration = 5000) {
    pose = next;
    poseStarted = performance.now();
    poseUntil = poseStarted + duration;
    $('room-status').textContent = stateNames[next] || stateNames.idle;
    render(poseStarted);
  }
  function setLighting(value) {
    night = value;
    $('day-mode').setAttribute('aria-pressed', String(!night));
    $('night-mode').setAttribute('aria-pressed', String(night));
    document.querySelector('.scene-wrap').classList.toggle('night', night);
    render(performance.now());
  }
  function checkCollection(announce = true) {
    const c = game.counts;
    const rules = { visitor: true, pet: c.pet >= 3, feed: c.feed >= 3, loaf: c.loaf >= 3, sleep: c.sleep >= 1, walk: c.walk >= 3, fart: c.fart >= 5, caretaker: ['pet', 'feed', 'loaf', 'sleep', 'stretch', 'fart'].every(key => c[key] >= 1) };
    const added = content.collection.filter(item => rules[item.id] && !game.unlocked.includes(item.id));
    for (const item of added) game.unlocked.push(item.id);
    if (added.length && announce) notify(`새 식빵 발견! ${added.map(item => item.name).join(' · ')}`);
    return added.length > 0;
  }
  function updateUI() {
    $('cozy-meter').value = game.cozy;
    $('full-meter').value = game.full;
    $('cozy-value').textContent = game.cozy;
    $('full-value').textContent = game.full;
    $('mood-label').textContent = game.cozy > 90 ? '완전 말랑' : '말랑말랑';
    $('interaction-count').textContent = Object.values(game.counts).reduce((sum, n) => sum + n, 0).toLocaleString('ko-KR');
    const count = game.unlocked.length;
    $('nav-collection-count').textContent = `${count}/8`;
    $('collection-total').textContent = count;
    $('collection-progress').style.width = `${count / 8 * 100}%`;
    for (const item of content.collection) {
      const card = document.querySelector(`[data-collection="${item.id}"]`);
      if (!card) continue;
      const unlocked = game.unlocked.includes(item.id);
      card.className = `collection-card ${unlocked ? 'unlocked' : 'locked'}`;
      card.querySelector('.card-availability').textContent = unlocked ? '수집 완료' : '발견 전';
      card.querySelector('.card-description').textContent = unlocked ? item.subtitle : item.unlockText;
    }
  }
  function playSound(action) {
    if (!soundEnabled || !audioCtx) return;
    try {
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = action === 'fart' ? 700 : 2200;
      const isFart = action === 'fart';
      osc.type = isFart ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(isFart ? 125 : 720, now);
      osc.frequency.exponentialRampToValueAtTime(isFart ? 43 : 1000, now + .13);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(isFart ? .055 : .08, now + .014);
      gain.gain.exponentialRampToValueAtTime(.001, now + (isFart ? .34 : .19));
      osc.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + .4);
      osc.onended = () => { osc.disconnect(); filter.disconnect(); gain.disconnect(); };
    } catch { /* Sound is optional; the game remains usable. */ }
  }
  function act(action, destination) {
    if (!actionKeys.includes(action)) return;
    const now = performance.now();
    if (now - lastManual < 220) return;
    lastManual = now;
    lastAuto = now;
    game.counts[action] = Math.min(999999, game.counts[action] + 1);
    if (action === 'pet' || action === 'loaf' || action === 'sleep' || action === 'stretch') game.cozy = Math.min(100, game.cozy + 3);
    if (action === 'feed') game.full = Math.min(100, game.full + 5);
    $('scene-hint').style.opacity = '0';
    if (action === 'walk') {
      targetX = Math.min(316, Math.max(66, Number.isFinite(destination) ? destination : (seraX > 190 ? 110 : 285)));
      facing = targetX < seraX ? -1 : 1;
      if (reducedMotion.matches) seraX = targetX;
      setPose('walk', 5200);
      pop('자가 배송 중');
    } else {
      targetX = seraX;
      setPose(action, action === 'sleep' ? 16000 : action === 'loaf' ? 11000 : 4800);
      if (action === 'sleep') setLighting(true);
      const texts = { pet: '포근함 +3', feed: '콕. 한 입.', loaf: '다리 수납 완료', sleep: 'Z z z', stretch: '쭈우욱', fart: '뽀옹.' };
      pop(texts[action]);
    }
    const lines = action === 'stretch' ? stretchLines : content.actions[action];
    say(pick(lines, action), true);
    playSound(action);
    checkCollection();
    updateUI();
    persist();
  }
  function render(now) {
    const frame = reducedMotion.matches ? 0 : Math.floor(now / 100);
    room.draw(ctx, { night, frame });
    ctx.fillStyle = night ? '#786c77' : '#b7b18b';
    ctx.fillRect(Math.round(seraX + 30), 278, 79, 4);
    ctx.fillRect(Math.round(seraX + 40), 282, 60, 2);
    sprite.draw(ctx, { state: pose, frame: reducedMotion.matches ? 0 : Math.floor((now - poseStarted) / 75), scale: 2, x: Math.round(seraX), y: 165, facing });
    if (pose === 'feed') {
      const mouth = facing < 0 ? seraX + 11 : seraX + 111;
      ctx.fillStyle = '#d29d5c';
      for (let i = 0; i < 3; i++) ctx.fillRect(Math.round(mouth + (i - 1) * 5), 273 + (i % 2) * 3, 2, 2);
    }
  }
  function frameLoop(now) {
    if (document.hidden) { rafId = null; return; }
    if (now - lastPaint >= 65 && activeTab === 'room') {
      const dt = Math.min(.12, (now - lastPaint) / 1000);
      if (pose === 'walk') {
        const distance = targetX - seraX;
        if (Math.abs(distance) > 1) seraX += Math.sign(distance) * Math.min(Math.abs(distance), 47 * dt);
        else if (now - poseStarted > 800) setPose('idle', 6000);
      }
      if (now > poseUntil && pose !== 'idle') setPose('idle', 6000);
      if (!reducedMotion.matches && now - lastManual > 17000 && now - lastAuto > 19000) {
        const next = pick(night ? ['sleep', 'loaf', 'blink'] : ['loaf', 'stretch', 'blink'], 'auto');
        setPose(next, next === 'sleep' ? 10000 : 6500);
        if (next === 'loaf') say('가만히 뒀더니 알아서 구워지는 중.');
        if (next === 'sleep') say('오늘의 마지막 일정: 인간이 있나 확인하고 자기.');
        if (next === 'stretch') say('가끔은 아무 말 없이 발 하나만 꺼냅니다.');
        lastAuto = now;
      }
      render(now);
      lastPaint = now;
    }
    rafId = requestAnimationFrame(frameLoop);
  }
  function drawSmall(id, state, scale = 2, frame = 0) {
    const c = $(id);
    if (!c) return;
    const cctx = c.getContext('2d');
    cctx.clearRect(0, 0, c.width, c.height);
    sprite.draw(cctx, { state, scale, frame });
  }
  function setTab(id, scroll = false) {
    if (!['room', 'album', 'guide', 'collection'].includes(id)) id = 'room';
    activeTab = id;
    for (const tab of document.querySelectorAll('[data-tab]')) {
      const selected = tab.dataset.tab === id;
      tab.setAttribute('aria-selected', String(selected));
      tab.classList.toggle('active', selected);
      tab.tabIndex = selected ? 0 : -1;
      const panel = $(tab.getAttribute('aria-controls'));
      panel.hidden = !selected;
      panel.classList.toggle('active', selected);
    }
    history.replaceState(null, '', `#${id}`);
    if (scroll) {
      $(`tab-${id}`).focus({ preventScroll: true });
      document.querySelector('.tabs').scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }
    if (id === 'room') render(performance.now());
  }
  function renderAlbum() {
    const grid = $('album-grid');
    photos.forEach((photo, index) => {
      const button = document.createElement('button');
      button.className = 'album-item';
      button.dataset.photo = index;
      button.setAttribute('aria-label', `${photo.title} 사진 크게 보기`);
      const frame = document.createElement('span');
      frame.className = 'photo-frame';
      const img = document.createElement('img');
      img.src = photo.src; img.alt = photo.alt; img.loading = 'lazy'; img.width = 1536; img.height = index === 0 ? 1340 : index === 1 ? 864 : 1164;
      frame.append(img);
      const caption = document.createElement('span');
      caption.className = 'album-caption';
      const number = document.createElement('small'); number.textContent = `SERA ARCHIVE · 00${index + 1}`;
      const title = document.createElement('strong'); title.textContent = photo.title;
      const subtitle = document.createElement('span'); subtitle.textContent = photo.subtitle;
      caption.append(number, title, subtitle); button.append(frame, caption); grid.append(button);
    });
  }
  function showPhoto(index) {
    photoIndex = (index + photos.length) % photos.length;
    const photo = photos[photoIndex];
    $('dialog-image').src = photo.src;
    $('dialog-image').alt = photo.alt;
    $('photo-caption').textContent = `${photo.title} — ${photo.subtitle}`;
    $('photo-index').textContent = `${photoIndex + 1} / ${photos.length}`;
    if (!$('photo-dialog').open) $('photo-dialog').showModal();
  }
  function renderGuide() {
    const grid = $('guide-grid');
    content.encyclopedia.forEach((item, index) => {
      const article = document.createElement('article'); article.className = 'guide-item';
      const no = document.createElement('span'); no.textContent = `CHAPTER 0${index + 1}`;
      const title = document.createElement('h3'); title.textContent = item.title;
      const subtitle = document.createElement('h4'); subtitle.textContent = item.subtitle;
      const body = document.createElement('p'); body.textContent = item.body;
      article.append(no, title, subtitle, body); grid.append(article);
    });
  }
  function renderCollection() {
    const grid = $('collection-grid');
    content.collection.forEach((item, index) => {
      const card = document.createElement('article'); card.dataset.collection = item.id;
      const code = document.createElement('div'); code.className = 'card-code';
      const no = document.createElement('span'); no.textContent = `NO.00${index + 1}`;
      const availability = document.createElement('span'); availability.className = 'card-availability';
      code.append(no, availability);
      const c = document.createElement('canvas'); c.width = 128; c.height = 128; c.setAttribute('aria-hidden', 'true');
      sprite.draw(c.getContext('2d'), { state: modes[item.id], frame: item.id === 'walk' ? 12 : 0, scale: 2 });
      const name = document.createElement('h3'); name.textContent = item.name;
      const description = document.createElement('p'); description.className = 'card-description';
      card.append(code, c, name, description); grid.append(card);
    });
  }
  function updateNews() {
    const news = content.news[newsIndex];
    $('news-number').textContent = String(newsIndex + 1).padStart(2, '0');
    $('news-title').textContent = news.title;
    $('news-body').textContent = news.body;
  }
  function talk(message) {
    if (/(안녕|하이|반가|hello)/i.test(message)) return '꼬꼬. (신입 인간이네. 일단 누워 봐. 침대 면접부터 보자.)';
    if (/(방구|뽕|똥|뿡)/.test(message)) return '꼬? (소리가 났다는 증거가 있나요. 저는 이렇게 고상하게 생겼는데요.)';
    if (/(먹|밥|간식|사료)/.test(message)) return '꼬꼬꼬! (그 안건은 매우 중요합니다. 부리 앞으로 서면 제출해 주세요.)';
    if (/(잠|자자|졸|잘자|잘 자)/.test(message)) return '꼬… (인간 온도 적절. 다리 수납 완료. 오늘 면담 여기까지.)';
    if (/(식빵|빵|버터|토스트)/.test(message)) return '꼬. (밀가루 0%. 자아 100%. 제빵에 실패한 게 아니라 닭에 성공한 겁니다.)';
    if (/(귀여|예쁘|이쁘|사랑|좋아)/.test(message)) return '꼬꼬. (알고는 있었는데 한 번만 더 말해 봐. 깃털 정리하고 들을게.)';
    if (/(월세|일해|취업|직업|돈)/.test(message)) return '꼬? (이미 귀엽고 있는데 이중으로 노동하라고요?)';
    if (/(메추리|다른 새)/.test(message)) return '꼬꼬. (각자 자기 방에서 평화롭게 삽시다. 제 무릎 좌석은 예약되어 있습니다.)';
    return pick(content.actions.talk, 'talk');
  }

  renderAlbum(); renderGuide(); renderCollection();
  checkCollection(false); updateUI(); persist();
  drawSmall('brand-sprite', 'idle', 1);
  drawSmall('bakery-sprite', 'sleep');
  drawSmall('guide-sprite', 'stretch', 4);
  updateNews(); setLighting(night);
  setTab(location.hash.slice(1));
  rafId = requestAnimationFrame(frameLoop);

  for (const button of document.querySelectorAll('[data-action]')) button.addEventListener('click', () => act(button.dataset.action));
  $('day-mode').addEventListener('click', () => setLighting(false));
  $('night-mode').addEventListener('click', () => setLighting(true));
  canvas.addEventListener('click', event => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * 480;
    const y = (event.clientY - rect.top) / rect.height * 292;
    if (x >= seraX + 10 && x <= seraX + 122 && y >= 175 && y <= 285) act('pet');
    else if (y >= 180) act('walk', x - 64);
    else say('방은 잘 봤지? 이제 집주인도 좀 봐 줘.');
  });
  canvas.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); act('pet'); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); act('walk', seraX - 90); }
    if (event.key === 'ArrowRight') { event.preventDefault(); act('walk', seraX + 90); }
  });
  document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => setTab(button.dataset.tab)));
  document.querySelectorAll('[data-open-tab]').forEach(button => button.addEventListener('click', () => setTab(button.dataset.openTab, true)));
  document.querySelector('.brand').addEventListener('click', event => { event.preventDefault(); setTab('room', true); });
  document.querySelector('.tabs').addEventListener('keydown', event => {
    const tabs = [...document.querySelectorAll('[data-tab]')];
    let index = tabs.indexOf(document.activeElement);
    if (index < 0) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = tabs.length - 1;
    else index = (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    setTab(tabs[index].dataset.tab); tabs[index].focus();
  });
  window.addEventListener('hashchange', () => setTab(location.hash.slice(1)));
  $('quote-next').addEventListener('click', () => { quoteIndex = (quoteIndex + 1) % content.sayings.length; $('daily-quote').textContent = content.sayings[quoteIndex]; });
  $('news-next').addEventListener('click', () => { newsIndex = (newsIndex + 1) % content.news.length; updateNews(); });
  document.addEventListener('click', event => { const button = event.target.closest('[data-photo]'); if (button) showPhoto(Number(button.dataset.photo)); });
  $('photo-close').addEventListener('click', () => $('photo-dialog').close());
  $('photo-prev').addEventListener('click', () => showPhoto(photoIndex - 1));
  $('photo-next').addEventListener('click', () => showPhoto(photoIndex + 1));
  $('photo-dialog').addEventListener('click', event => { if (event.target === $('photo-dialog')) { const r = event.target.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) $('photo-dialog').close(); } });
  $('photo-dialog').addEventListener('keydown', event => { if (event.key === 'ArrowLeft') { event.preventDefault(); showPhoto(photoIndex - 1); } if (event.key === 'ArrowRight') { event.preventDefault(); showPhoto(photoIndex + 1); } });
  $('talk-form').addEventListener('submit', event => {
    event.preventDefault();
    const message = $('talk-input').value.trim();
    if (!message) { $('talk-input').focus(); return; }
    $('talk-reply').textContent = talk(message);
    $('talk-input').value = '';
    playSound('pet');
  });
  $('sound-toggle').addEventListener('click', async () => {
    if (!audioCtx) {
      try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch { notify('이 브라우저에서는 소리를 재생할 수 없어요. 다른 기능은 그대로 쓸 수 있어요.'); return; }
    }
    soundEnabled = !soundEnabled;
    if (soundEnabled) {
      try { await audioCtx.resume(); } catch { soundEnabled = false; }
    }
    $('sound-toggle').setAttribute('aria-pressed', String(soundEnabled));
    $('sound-toggle').setAttribute('aria-label', soundEnabled ? '소리 끄기' : '소리 켜기');
    $('sound-toggle').querySelector('span').textContent = soundEnabled ? '소리 켬' : '소리 끔';
    $('sound-toggle').querySelector('use').setAttribute('href', soundEnabled ? '#i-sound' : '#i-muted');
    if (soundEnabled) playSound('pet');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(rafId); rafId = null; }
    else if (!rafId) { lastPaint = performance.now(); rafId = requestAnimationFrame(frameLoop); }
  });
  reducedMotion.addEventListener('change', () => render(performance.now()));
})();
