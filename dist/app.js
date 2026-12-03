'use strict';

const icons = {
  plane: '<path d="M17 21v-8l-5-3V4a2 2 0 0 0-4 0v6l-5 3v3l5-1v3l-2 2v2l4-1 4 1v-2l-2-2v-3l5 1v-3" transform="translate(2 0)"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<path fill="currentColor" stroke="none" d="M7 4.5a1 1 0 0 1 1.5-.85l12 7.5a1 1 0 0 1 0 1.7l-12 7.5A1 1 0 0 1 7 19.5z"/>',
  crosshair: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="1"/>',
  list: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
  repeat: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.2 8a7 7 0 0 1 11.6-2l3.2 3M4 15l3.2 3A7 7 0 0 0 18.8 16"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>'
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
}

document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });

const standardAircraft = [...aircraft, ...internationalAircraft, ...heavyAircraft];
const extraAircraft = kvbNewTypes.map(item => ({ ...item, ...kvbPhotos[item.id][0] }));
const inventory = [...standardAircraft, ...extraAircraft];
const byId = new Map(inventory.map(item => [item.id, item]));
const kvbAircraft = kvbRoster.map(id => {
  const item = byId.get(id);
  return kvbNames[id] ? { ...item, name: kvbNames[id] } : item;
});
const extraIds = new Set(extraAircraft.map(item => item.id));
const alternatePhotos = Object.fromEntries(kvbRoster.map(id => [
  id, [...(alternateJetPhotos[id] || []), ...(kvbPhotos[id] || []).slice(extraIds.has(id) ? 1 : 0)]
]));
const photoGalleries = { ...alternateJetPhotos, ...alternatePhotos };
const usRussianOrigins = new Set(['Russia', 'Soviet Union', 'United States']);
const usRussianJets = standardAircraft.filter(item =>
  item.type === 'jets' && (item.id === 'typhoon' || item.origin.split(' / ').every(origin => usRussianOrigins.has(origin))));
const standaloneTypes = [
  { id: 'jets', title: 'Jets', description: 'Compare wings, intakes, and tail shapes.', cover: ['typhoon'] },
  { id: 'helicopters', title: 'Helicopters', description: 'Look for rotor layouts, landing gear, and cabin shapes.', cover: ['ka-52'] }
];
const aircraftTypes = [...standaloneTypes, { id: 'heavy', title: 'Bombers & Transports' }];
const catalogTypes = [...aircraftTypes, { id: 'drones', title: 'Drones' }, { id: 'tiltrotors', title: 'Tiltrotors' }];
const mixedTheme = { id: 'mix', title: 'Mixed Aircraft', description: 'Practice with jets, helicopters, bombers, and transports.', cover: ['gripen', 'aw101'] };
const usRussianTheme = { id: 'us-russian-jets', title: 'Russian & U.S. Jets', description: 'Identify U.S., Russian, and Soviet jets, plus the Eurofighter Typhoon.', cover: ['su57', 'f18'] };
const kvbTheme = { id: 'kvb-target-id', title: 'KVB Target ID', description: 'One photo per aircraft, from the F/A-18 Hornet to the MQ-9 Reaper.', cover: ['f18', 'mq9'] };
const themes = [kvbTheme, ...standaloneTypes, mixedTheme, usRussianTheme];
const quizTopics = [mixedTheme, ...standaloneTypes, usRussianTheme, kvbTheme];
const main = document.querySelector('#main');
const storageKey = 'flightdeck.quizzes.v2';
const progressKey = 'flightdeck.progress.v1';
const roundLength = 12;
const pageSize = 24;
const origins = [...new Set(inventory.flatMap(item => item.origin.split(' / ')))].sort((a, b) => a.localeCompare(b));
let saved = readSaved();
let progress = readProgress();
let catalogState = { query: '', type: 'mix', origin: '', limit: pageSize };
let view = '';
let game;
let draft;
let photoTimeout;
const photoRotation = new Map();

function readProgress() {
  const clean = { answered: 0, correct: 0, missed: [], seen: [] };
  try {
    const data = JSON.parse(localStorage.getItem(progressKey));
    if (!data || !Array.isArray(data.missed)) return clean;
    return {
      answered: Number.isSafeInteger(data.answered) && data.answered >= 0 ? data.answered : 0,
      correct: Number.isSafeInteger(data.correct) && data.correct >= 0 ? data.correct : 0,
      missed: [...new Set(data.missed.filter(id => byId.has(id)))],
      seen: Array.isArray(data.seen) ? [...new Set(data.seen.filter(id => byId.has(id)))] : []
    };
  } catch {
    return clean;
  }
}

function updateReviewCount() {
  const label = document.querySelector('#nav-count');
  label.hidden = !progress.missed.length;
  label.textContent = progress.missed.length;
}

function recordAnswer(id, correct) {
  progress.answered++;
  if (correct) progress.correct++;
  if (byId.has(id)) {
    if (!progress.seen.includes(id)) progress.seen.push(id);
    if (correct) progress.missed = progress.missed.filter(item => item !== id);
    else if (!progress.missed.includes(id)) progress.missed.push(id);
  }
  try {
    localStorage.setItem(progressKey, JSON.stringify(progress));
  } catch {
    // Keep progress available for the current page when browser storage is unavailable.
  }
  updateReviewCount();
}

function readSaved() {
  try {
    const records = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(records) ? records.filter(record => record && Array.isArray(record.questions) && record.questions.length) : [];
  } catch {
    return [];
  }
}

function persist(records) {
  localStorage.setItem(storageKey, JSON.stringify(records));
  saved = records;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function shuffle(items) {
  const output = [...items];
  for (let index = output.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [output[index], output[other]] = [output[other], output[index]];
  }
  return output;
}

function getAircraft(topic) {
  if (topic === kvbTheme.id) return kvbAircraft;
  if (topic === usRussianTheme.id) return usRussianJets;
  if (topic === 'all') return inventory;
  return topic === 'mix' ? standardAircraft : standardAircraft.filter(item => item.type === topic);
}

function safePhoto(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

function questionPhoto(question) {
  const alternate = photoGalleries[question.photoId]?.[question.photoVariant - 1];
  const photo = alternate || byId.get(question.photoId);
  return photo ? { ...photo, src: photo.photo } : { src: safePhoto(question.photoUrl) };
}

function nextPhotoVariant(id) {
  const gallery = photoGalleries[id];
  if (!gallery?.length) return 0;
  let variants = photoRotation.get(id);
  if (!variants?.length) {
    variants = shuffle(Array.from({ length: gallery.length + 1 }, (_, index) => index));
    photoRotation.set(id, variants);
  }
  return variants.pop();
}

function photoCredit(item) {
  if (!item.credit) return '';
  const [author, license] = (item.attribution || 'Photo credit').split(' · ');
  const source = `<a href="${escapeHtml(item.credit)}" target="_blank" rel="noopener noreferrer">${escapeHtml(author)}</a>`;
  const terms = item.licenseUrl && license
    ? ` · <a href="${escapeHtml(item.licenseUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(license)}</a> · ${escapeHtml(item.modification || 'Resized')}`
    : license ? ' · ' + escapeHtml(license) : '';
  return source + terms;
}

function makeQuestions(topic, count, pool = getAircraft(topic), prioritizeNew = false) {
  function order(items) {
    const shuffled = shuffle(items);
    if (!prioritizeNew) return shuffled;
    const seen = new Set(progress.seen);
    return shuffled.sort((a, b) => Number(seen.has(a.id)) - Number(seen.has(b.id)));
  }
  let lineup = order(pool).slice(0, count);
  if (topic === 'mix' && count < pool.length) {
    const groups = aircraftTypes.map(({ id }) => order(pool.filter(item => item.type === id)))
      .filter(group => group.length);
    const perType = Math.floor(count / groups.length);
    const balanced = groups.flatMap(group => group.splice(0, perType));
    lineup = shuffle([...balanced, ...order(groups.flat()).slice(0, count - balanced.length)]);
  }
  const answerPool = getAircraft(topic);
  return lineup.map(item => {
    const candidates = shuffle(answerPool.filter(other => other.id !== item.id && (!item.family || other.family !== item.family)));
    const preferredType = item.type === 'tiltrotors' ? 'helicopters' : item.type;
    candidates.sort((a, b) => Number(b.type === preferredType) - Number(a.type === preferredType));
    const alternatives = candidates.slice(0, 3);
    const choices = shuffle([item.name, ...alternatives.map(other => other.name)]);
    return { photoId: item.id, choices, correct: choices.indexOf(item.name), note: item.note, photoName: item.name };
  });
}

function action(label, name, className = 'subtle', symbol, id) {
  return '<button type="button" class="button ' + className + '" data-action="' + name + '"' + (id ? ' data-id="' + escapeHtml(id) + '"' : '') + '>' + (symbol ? icon(symbol) : '') + label + '</button>';
}

function switchView(name) {
  clearTimeout(photoTimeout);
  view = name;
  document.querySelectorAll('.nav-tab').forEach(button => {
    const active = name === button.dataset.action;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

function focusHeading() {
  const heading = main.querySelector('h1');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function renderHome(focus = true) {
  switchView('home');
  main.replaceChildren(document.querySelector('#home').content.cloneNode(true));
  main.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });
  showCards();
  const featured = inventory.find(item => /^rafale/.test(item.id)) || byId.get('f22');
  main.querySelector('.hero').style.setProperty('--hero-image', 'url("' + featured.photo + '")');
  main.querySelector('#feature-name').textContent = featured.name.toUpperCase();
  main.querySelector('#feature-credit').innerHTML = photoCredit(featured);
  main.querySelector('#catalog-scope').textContent = inventory.length + ' aircraft across ' + origins.length + ' design origins';
  const accuracy = progress.answered ? Math.round(progress.correct / progress.answered * 100) + '%' : '–';
  main.querySelector('#practice-stats').innerHTML = `
    <div class="stat"><b>${progress.seen.length} / ${inventory.length}</b>Aircraft seen</div>
    <div class="stat"><b>${accuracy}</b>Accuracy</div>
    <div class="stat"><b>${progress.missed.length}</b>To review</div>`;
  if (focus) focusHeading();
}

function showCards() {
  main.querySelector('#cards').innerHTML = themes.map(theme => {
    const images = theme.cover.map(id => byId.get(id)).filter(Boolean);
    return `<article class="card">
      <div class="card-image${images.length > 1 ? ' mix' : ''}">${images.map(item => `<img src="${escapeHtml(item.photo)}" referrerpolicy="no-referrer" alt="">`).join('')}</div>
      <div class="card-body"><h3>${theme.title}</h3><p>${theme.description}</p>
        <div class="card-bottom">${theme.id === kvbTheme.id
          ? `<button class="roster-link meta" data-action="kvb-roster" aria-label="View all ${kvbAircraft.length} KVB aircraft">${icon('list')} ${kvbAircraft.length} aircraft</button>`
          : `<span class="meta">${icon('list')} ${getAircraft(theme.id).length} aircraft</span>`}
        ${action('Practice', 'play', 'subtle', 'play', theme.id)}</div>
      </div>
      <div class="cover-credits photo-credit">${images.map(photoCredit).join(' / ')}</div>
    </article>`;
  }).join('');
}

function searchKey(value) {
  return value.toLocaleLowerCase().normalize('NFD').replace(/\p{Mark}|[^\p{Letter}\p{Number}]/gu, '');
}

function catalogItems() {
  const query = searchKey(catalogState.query);
  const pool = catalogState.type === kvbTheme.id ? kvbAircraft : inventory;
  return pool.filter(item => catalogState.type === 'mix' || catalogState.type === kvbTheme.id || item.type === catalogState.type)
    .filter(item => (!catalogState.origin || item.origin.split(' / ').includes(catalogState.origin)) &&
      (!query || searchKey(item.name + ' ' + item.origin).includes(query)))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}

function renderCatalog() {
  switchView('catalog');
  main.innerHTML = `<section class="catalog">
    <div class="view-head"><div><h1 class="view-title">Aircraft library</h1>
    <p class="lede">Study ${inventory.length} postwar military aircraft and the features that distinguish them.</p></div></div>
    <div class="panel catalog-filters">
      <label class="field">Search aircraft<input id="catalog-search" type="search" placeholder="Aircraft name or country" value="${escapeHtml(catalogState.query)}"></label>
      <label class="field">Aircraft set<select id="catalog-type"><option value="mix">All aircraft</option>${[kvbTheme, ...catalogTypes].map(theme => `<option value="${theme.id}" ${theme.id === catalogState.type ? 'selected' : ''}>${theme.title}</option>`).join('')}</select></label>
      <label class="field">Design origin<select id="catalog-origin"><option value="">All origins</option>${origins.map(origin => `<option ${origin === catalogState.origin ? 'selected' : ''}>${escapeHtml(origin)}</option>`).join('')}</select></label>
    </div>
    <div class="catalog-summary"><p class="meta" id="catalog-count" role="status"></p>${action('Practice this set', 'practice-catalog', 'subtle', 'play')}</div>
    <div class="cards catalog-grid" id="catalog-grid"></div>
    <div id="catalog-pagination" class="catalog-pagination"></div>
  </section>`;
  showCatalogItems();
  focusHeading();
}

function studyCard(item) {
  return `<article class="card study-card">
    <div class="study-photo"><img loading="lazy" decoding="async" src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.name)}" referrerpolicy="no-referrer"></div>
    <div class="card-body">
      <div class="study-origin">${escapeHtml(item.origin)}</div>
      <h2>${escapeHtml(item.name)}</h2>
      <p>${escapeHtml(item.note)}</p>
      <div class="photo-credit">${photoCredit(item)}</div>
    </div>
  </article>`;
}

function showCatalogItems() {
  const results = catalogItems();
  const showing = results.slice(0, catalogState.limit);
  main.querySelector('#catalog-count').textContent = results.length
    ? 'Showing ' + showing.length + ' of ' + results.length + ' aircraft'
    : 'No aircraft match these filters.';
  main.querySelector('[data-action="practice-catalog"]').disabled = !results.length;
  main.querySelector('#catalog-grid').innerHTML = showing.map(studyCard).join('');
  main.querySelector('#catalog-pagination').innerHTML = showing.length < results.length ? action('Show more aircraft', 'catalog-more', 'subtle') : '';
}

function renderReview() {
  switchView('review');
  const missed = progress.missed.map(id => byId.get(id)).filter(Boolean);
  main.innerHTML = `<section class="catalog">
    <div class="view-head"><div><h1 class="view-title">Review missed aircraft</h1>
    <p class="lede">${missed.length ? 'Study the recognition clues, then try these aircraft again.' : 'Aircraft you miss during practice will appear here.'}</p></div>
    ${missed.length ? action('Practice missed aircraft', 'practice-missed', 'primary', 'play') : action('Start mixed practice', 'play', 'primary', 'play', 'mix')}</div>
    ${missed.length ? `<div class="cards catalog-grid">${missed.map(studyCard).join('')}</div>` : ''}
  </section>`;
  focusHeading();
}

function startQuiz(quiz) {
  if (!quiz.questions.length) return;
  switchView('game');
  game = { quiz, index: 0, history: [], locked: false, ready: false };
  renderQuestion();
}

function renderQuestion() {
  clearTimeout(photoTimeout);
  game.locked = false;
  game.ready = false;
  const question = game.quiz.questions[game.index];
  const photo = questionPhoto(question);
  const position = game.index + 1;
  main.innerHTML = `<section class="workspace">
    ${action('Exit practice', 'exit')}
    <div class="game-top"><strong>QUESTION ${position} / ${game.quiz.questions.length}</strong><span class="meta">${escapeHtml(game.quiz.title)}</span></div>
    <div class="track" aria-hidden="true"><div style="width:${position / game.quiz.questions.length * 100}%"></div></div>
    <div class="panel game-question"><h1>What is this?</h1>
      <div class="quiz-photo">
        <figure class="quiz-picture" hidden>
          <img id="question-photo" alt="Aircraft to identify" referrerpolicy="no-referrer">
          <figcaption id="photo-caption" hidden></figcaption>
        </figure>
        <p id="photo-status" role="status">Loading photo…</p>
        <div id="photo-controls" class="toolbar" hidden>${action('Retry photo', 'retry-photo')}${action('Skip question', 'skip-photo')}</div>
      </div></div>
    <div class="answers">${question.choices.map((choice, index) => `<button class="answer" data-action="answer" data-index="${index}" disabled><span aria-hidden="true">${'ABCD'[index]}</span>${escapeHtml(choice)}</button>`).join('')}</div>
    <div id="feedback" class="panel feedback" hidden></div></section>`;
  focusHeading();
  const image = main.querySelector('#question-photo');
  let settled = false;
  function showPhoto() {
    if (settled || !image.isConnected) return;
    settled = true;
    clearTimeout(photoTimeout);
    game.ready = true;
    main.querySelector('.quiz-picture').hidden = false;
    main.querySelector('#photo-status').hidden = true;
    main.querySelectorAll('.answer').forEach(button => { button.disabled = false; });
  }
  function photoFailed() {
    if (settled || !image.isConnected) return;
    settled = true;
    clearTimeout(photoTimeout);
    main.querySelector('#photo-status').textContent = 'The photo could not load.';
    main.querySelector('#photo-controls').hidden = false;
  }
  image.addEventListener('load', showPhoto, { once: true });
  image.addEventListener('error', photoFailed, { once: true });
  photoTimeout = setTimeout(photoFailed, 12000);
  if (photo.src) image.src = photo.src;
  else photoFailed();
}

function answerQuestion(index) {
  if (game.locked || !game.ready) return;
  game.locked = true;
  const question = game.quiz.questions[game.index];
  const correct = index === question.correct;
  game.history.push({ question, index, correct });
  if (game.quiz.track) recordAnswer(question.photoId, correct);

  main.querySelectorAll('.answer').forEach((button, option) => {
    button.disabled = true;
    const right = option === question.correct;
    button.classList.add(right ? 'correct' : option === index ? 'wrong' : 'muted');
    if (right || option === index) {
      button.firstElementChild.innerHTML = icon(right ? 'check' : 'x');
      button.setAttribute('aria-label', question.choices[option] + (right ? ', correct answer' : ', your incorrect answer'));
    }
  });

  const feedback = main.querySelector('#feedback');
  const photo = questionPhoto(question);
  const item = byId.get(question.photoId);
  const caption = main.querySelector('#photo-caption');
  caption.innerHTML = `<strong>${escapeHtml(question.photoName || item?.name || question.choices[question.correct])}</strong>
    <span>${escapeHtml(item?.origin || question.origin || 'Origin not specified')}</span>`;
  caption.hidden = false;
  feedback.hidden = false;
  feedback.innerHTML = `<h2 tabindex="-1" aria-describedby="photo-caption">${correct ? 'Correct' : 'Incorrect'}</h2>
    <p><strong>Recognition clue</strong> · ${escapeHtml(question.note)}</p>
    ${photo.credit ? `<p class="photo-credit">${photoCredit(photo)}</p>` : ''}
    ${action(game.index + 1 === game.quiz.questions.length ? 'See results' : 'Next aircraft', 'next', 'primary')}`;
  feedback.querySelector('h2').focus();
}

function renderResults() {
  switchView('results');
  const answered = game.history.filter(item => item.index >= 0);
  const correct = answered.filter(item => item.correct).length;
  const missed = answered.filter(item => !item.correct);
  const leadAction = game.quiz.editorPreview
    ? action('Back to editor', 'back-editor', 'primary')
    : game.quiz.track && missed.length
      ? action('Practice these misses', 'retry-misses', 'primary', 'repeat')
      : action('Practice again', 'replay', 'primary', 'play');
  main.innerHTML = `<section class="workspace">
    <div class="panel results"><h1 class="view-title">Practice complete</h1><p>${escapeHtml(game.quiz.title)}</p>
      <div class="stats"><div class="stat"><b>${correct} / ${answered.length}</b>Correct answers</div><div class="stat"><b>${missed.length}</b>Missed aircraft</div></div>
      <div class="toolbar">${leadAction}${action('Back to practice', 'home')}</div>
    </div>
    <ol class="review">${game.history.map(({ question, index, correct }, position) => `<li><strong>${position + 1}. ${escapeHtml(question.choices[question.correct])}</strong>
      <p>${correct ? 'Correct' : index < 0 ? 'Photo unavailable' : 'You chose ' + escapeHtml(question.choices[index])}</p>
      <p>${escapeHtml(question.note)}</p></li>`).join('')}</ol>
    </section>`;
  focusHeading();
}

function startPractice(title, topic, pool = getAircraft(topic)) {
  const standardRound = themes.some(theme => theme.title === title);
  const fullRound = topic === usRussianTheme.id || topic === kvbTheme.id;
  const limit = standardRound && !fullRound ? Math.min(roundLength, pool.length) : pool.length;
  const questions = makeQuestions(topic, limit, pool, standardRound);
  for (const question of questions) {
    question.photoVariant = nextPhotoVariant(question.photoId);
  }
  startQuiz({ title, topic, pool, track: true, questions });
}

function emptyQuestion() {
  return { photoId: '', photoUrl: '', origin: '', choices: ['', '', '', ''], correct: 0, note: '' };
}

function openEditor(quiz) {
  switchView('create');
  draft = quiz ? { id: quiz.id, title: quiz.title, questions: structuredClone(quiz.questions) } : { title: '', questions: [emptyQuestion()] };
  renderEditor(true);
}

function renderEditor(focus = false) {
  main.innerHTML = `<section class="workspace">
    <div class="view-head"><div><h1 class="view-title">${draft.id ? 'Edit quiz' : 'Create a quiz'}</h1>
    <p class="lede">Generate a photo quiz or choose pictures and write your own answers.</p></div></div>
    <div class="panel"><h2>Generate questions</h2>
      <div class="editor-grid">
        <label class="field">Topic<select id="topic">${quizTopics.map(theme => `<option value="${theme.id}">${theme.title}</option>`).join('')}</select></label>
        <label class="field">Questions<select id="count"><option value="4">4</option><option value="6" selected>6</option><option value="8">8</option><option value="12">12</option></select></label>
      </div><div class="form-actions">${action('Add generated questions', 'generate', 'secondary', 'plus')}</div>
    </div>
    <form id="editor">
      <div class="panel"><label class="field">Quiz title<input name="title" required maxlength="80" placeholder="e.g. Warbirds challenge" value="${escapeHtml(draft.title)}"></label></div>
      ${draft.questions.map(renderQuestionEditor).join('')}
      <div class="form-actions">${action('Add question', 'add', 'subtle', 'plus')}
      <button class="button primary" type="submit" value="save">Save quiz</button>
      <button class="button secondary" type="submit" value="test">${icon('play')}Test play</button></div>
      <p class="message" id="editor-message" role="status"></p>
    </form>
  </section>`;
  if (focus) focusHeading();
}

function renderQuestionEditor(question, index) {
  return `<section class="question-editor" data-question="${index}">
    <div class="question-head"><h2>Question ${index + 1}</h2>${draft.questions.length > 1 ? action('Remove', 'remove', 'subtle', 'x', String(index)) : ''}</div>
    <div class="editor-grid">
      <label class="field">Aircraft photo<select class="photo-id">
        <option value="">Use an image URL</option>
        ${inventory.map(item => `<option value="${item.id}" ${item.id === question.photoId ? 'selected' : ''}>${item.name}</option>`).join('')}
      </select></label>
      <label class="field photo-url-field" ${question.photoId ? 'hidden' : ''}>Image URL<input type="url" class="photo-url" maxlength="1600" placeholder="https://…" value="${escapeHtml(question.photoUrl)}" ${question.photoId ? 'disabled' : 'required'}></label>
      <label class="field photo-origin-field" ${question.photoId ? 'hidden' : ''}>Country of design (optional)<input class="photo-origin" maxlength="100" value="${escapeHtml(question.origin)}" ${question.photoId ? 'disabled' : ''}></label>
    </div>
    <fieldset><legend>Answers · Select the correct one</legend><div class="editor-grid">
    ${question.choices.map((choice, option) => `<div class="edit-option">
      <input type="radio" name="correct-${index}" value="${option}" aria-label="Mark answer ${'ABCD'[option]} correct" ${question.correct === option ? 'checked' : ''}>
      <label class="field">Answer ${'ABCD'[option]}<input class="choice" required maxlength="100" value="${escapeHtml(choice)}"></label></div>`).join('')}
    </div></fieldset>
    <label class="field">Recognition clue<textarea class="note" required maxlength="240" placeholder="e.g. Look for its twin tail booms.">${escapeHtml(question.note)}</textarea></label>
  </section>`;
}

function captureDraft() {
  const form = main.querySelector('#editor');
  draft.title = form.elements.title.value.trim();
  draft.questions = Array.from(form.querySelectorAll('[data-question]'), section => ({
    photoId: section.querySelector('.photo-id').value,
    photoUrl: section.querySelector('.photo-url').value.trim(),
    origin: section.querySelector('.photo-origin').value.trim(),
    choices: Array.from(section.querySelectorAll('.choice'), input => input.value.trim()),
    correct: Number(section.querySelector('input[type="radio"]:checked').value),
    note: section.querySelector('.note').value.trim()
  }));
}

function renderSaved(message = '') {
  switchView('mine');
  main.innerHTML = `<section class="workspace"><div class="view-head">
    <div><h1 class="view-title">My quizzes</h1><p class="lede">Custom quizzes saved in this browser.</p></div>
    ${action('Create quiz', 'create', 'primary', 'plus')}</div>
    ${message ? `<p class="lede" role="status">${escapeHtml(message)}</p>` : ''}
    ${saved.length ? saved.map(quiz => `<article class="saved-row"><div><h2>${escapeHtml(quiz.title)}</h2>
      <p class="lede">${quiz.questions.length} ${quiz.questions.length === 1 ? 'question' : 'questions'}</p></div>
      <div class="toolbar">${action('Play', 'custom-play', 'primary', 'play', quiz.id)}
      ${action('Edit', 'edit', 'subtle', null, quiz.id)}
      ${action('Delete', 'delete', 'subtle', null, quiz.id)}</div></article>`).join('') :
      '<div class="panel"><h2>No saved quizzes yet</h2><p class="lede">Create a quiz to play it again here.</p></div>'}
  </section>`;
  focusHeading();
}

main.addEventListener('change', event => {
  if (event.target.id === 'catalog-type' || event.target.id === 'catalog-origin') {
    const key = event.target.id === 'catalog-type' ? 'type' : 'origin';
    catalogState[key] = event.target.value;
    catalogState.limit = pageSize;
    showCatalogItems();
    return;
  }
  if (event.target.matches('.photo-id')) {
    const editor = event.target.closest('.question-editor');
    const field = editor.querySelector('.photo-url-field');
    const originField = editor.querySelector('.photo-origin-field');
    const useLibrary = Boolean(event.target.value);
    field.hidden = useLibrary;
    originField.hidden = useLibrary;
    originField.querySelector('input').disabled = useLibrary;
    const input = field.querySelector('input');
    input.disabled = useLibrary;
    input.required = !useLibrary;
  }
  if (event.target.id === 'topic') {
    const count = main.querySelector('#count');
    const maximum = getAircraft(event.target.value).length;
    Array.from(count.options).forEach(option => { option.disabled = Number(option.value) > maximum; });
    if (Number(count.value) > maximum) count.value = String(maximum);
  }
});

main.addEventListener('input', event => {
  if (event.target.id !== 'catalog-search') return;
  catalogState.query = event.target.value;
  catalogState.limit = pageSize;
  showCatalogItems();
});

main.addEventListener('submit', event => {
  if (event.target.id !== 'editor') return;
  event.preventDefault();
  captureDraft();
  const message = main.querySelector('#editor-message');
  if (!draft.title || draft.questions.some(q => !questionPhoto(q).src || !q.note || q.choices.some(choice => !choice))) {
    message.textContent = 'Enter a title, a library photo or HTTPS image URL, four answers, and a recognition clue for each question.';
    return;
  }
  if (draft.questions.some(q => new Set(q.choices.map(choice => choice.toLowerCase())).size !== 4)) {
    message.textContent = 'Use four different answers in each question.';
    return;
  }
  if (event.submitter?.value === 'test') {
    startQuiz({ ...structuredClone(draft), editorPreview: true });
    return;
  }
  const record = { ...draft, id: draft.id || crypto.randomUUID() };
  try {
    persist(draft.id ? saved.map(quiz => quiz.id === record.id ? record : quiz) : [...saved, record]);
  } catch {
    message.textContent = 'This browser could not save the quiz. You can still test play it.';
    return;
  }
  renderSaved('Quiz saved.');
});

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { action: task, id, index } = button.dataset;
  const quiz = id ? saved.find(record => record.id === id) : null;
  switch (task) {
    case 'home': renderHome(); break;
    case 'catalog': renderCatalog(); break;
    case 'kvb-roster':
      catalogState = { query: '', type: kvbTheme.id, origin: '', limit: pageSize };
      renderCatalog();
      break;
    case 'catalog-more': {
      const firstNewCard = catalogState.limit;
      catalogState.limit += pageSize;
      showCatalogItems();
      const card = main.querySelectorAll('.study-card')[firstNewCard];
      if (card) {
        card.tabIndex = -1;
        card.focus();
      }
      break;
    }
    case 'review': renderReview(); break;
    case 'practice-catalog': startPractice('Aircraft library practice', catalogState.type === kvbTheme.id ? kvbTheme.id : 'all', catalogItems()); break;
    case 'practice-missed': startPractice('Review missed aircraft', 'all', progress.missed.map(key => byId.get(key)).filter(Boolean)); break;
    case 'retry-misses': {
      const topic = game.quiz.topic;
      const pool = new Map(getAircraft(topic).map(item => [item.id, item]));
      const missed = game.history.filter(item => !item.correct && item.index >= 0).map(item => pool.get(item.question.photoId)).filter(Boolean);
      startPractice('Review missed aircraft', topic, missed);
      break;
    }
    case 'mine': renderSaved(); break;
    case 'create': openEditor(); break;
    case 'edit': if (quiz) openEditor(quiz); break;
    case 'custom-play': if (quiz) startQuiz(quiz); break;
    case 'delete':
      if (quiz && window.confirm('Delete “' + quiz.title + '”?')) {
        try {
          persist(saved.filter(record => record.id !== id));
          renderSaved('Quiz deleted.');
        } catch {
          renderSaved('This browser could not delete the quiz.');
        }
      }
      break;
    case 'play': {
      const theme = themes.find(entry => entry.id === id);
      if (theme) startPractice(theme.title, theme.id);
      break;
    }
    case 'answer': answerQuestion(Number(index)); break;
    case 'retry-photo': renderQuestion(); break;
    case 'skip-photo':
      if (game.ready || main.querySelector('#photo-controls').hidden) break;
      game.history.push({ question: game.quiz.questions[game.index], index: -2, correct: false });
      advanceQuestion();
      break;
    case 'next': advanceQuestion(); break;
    case 'replay':
      if (game.quiz.track) startPractice(game.quiz.title, game.quiz.topic, game.quiz.pool);
      else startQuiz(game.quiz);
      break;
    case 'exit':
      if (game.quiz.editorPreview) openEditor(game.quiz);
      else if (game.quiz.id) renderSaved();
      else if (game.quiz.title === 'Review missed aircraft') renderReview();
      else if (game.quiz.title === 'Aircraft library practice') renderCatalog();
      else renderHome();
      break;
    case 'back-editor': openEditor(game.quiz); break;
    case 'generate': {
      captureDraft();
      const topic = main.querySelector('#topic').value;
      const count = Number(main.querySelector('#count').value);
      const generated = makeQuestions(topic, count);
      const first = draft.questions[0];
      if (draft.questions.length === 1 && !first.photoId && !first.photoUrl && !first.origin && !first.note && first.choices.every(choice => !choice)) draft.questions = [];
      draft.questions.push(...generated);
      if (!draft.title) draft.title = themes.find(theme => theme.id === topic)?.title || mixedTheme.title;
      renderEditor();
      main.querySelector('#editor-message').textContent = generated.length + ' questions added.';
      main.querySelector('[data-question="' + (draft.questions.length - generated.length) + '"] .photo-id').focus();
      break;
    }
    case 'add':
      captureDraft();
      draft.questions.push(emptyQuestion());
      renderEditor();
      main.querySelector('[data-question="' + (draft.questions.length - 1) + '"] .photo-id').focus();
      break;
    case 'remove':
      captureDraft();
      draft.questions.splice(Number(id), 1);
      renderEditor();
      main.querySelector('[data-question="' + Math.min(Number(id), draft.questions.length - 1) + '"] .photo-id').focus();
      break;
  }
});

function advanceQuestion() {
  game.index++;
  if (game.index >= game.quiz.questions.length) renderResults();
  else renderQuestion();
}

document.addEventListener('keydown', event => {
  if (view === 'game' && game.ready && !game.locked && !event.altKey && !event.ctrlKey && !event.metaKey && /^[1-4]$/.test(event.key)) {
    answerQuestion(Number(event.key) - 1);
  }
});

updateReviewCount();
if (window.location?.hash === '#kvb-target-id') startPractice(kvbTheme.title, kvbTheme.id);
else renderHome(false);
