'use strict';

const icons = {
  plane: '<path d="M17 21v-8l-5-3V4a2 2 0 0 0-4 0v6l-5 3v3l5-1v3l-2 2v2l4-1 4 1v-2l-2-2v-3l5 1v-3" transform="translate(2 0)"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<path fill="currentColor" stroke="none" d="M7 4.5a1 1 0 0 1 1.5-.85l12 7.5a1 1 0 0 1 0 1.7l-12 7.5A1 1 0 0 1 7 19.5z"/>',
  crosshair: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="1"/>',
  list: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>'
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
}

document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });

const themes = [
  { id: 'jets', title: 'Jets', description: 'Identify military jets by their distinctive shapes.', cover: ['f16'] },
  { id: 'helicopters', title: 'Helicopters', description: 'Recognize military helicopters from photos.', cover: ['ah64'] },
  { id: 'mix', title: 'Jets + Helicopters', description: 'Switch between both aircraft types in one round.', cover: ['f22', 'uh60'] }
];

const timeChoices = [10, 15, 20, 30, 45, 60];
const main = document.querySelector('#main');
const storageKey = 'flightdeck.quizzes.v2';
let saved = readSaved();
let view = '';
let game;
let timer;
let draft;
let photoTimeout;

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
  return topic === 'mix' ? aircraft : aircraft.filter(item => item.type === topic);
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
  const builtIn = aircraft.find(item => item.id === question.photoId);
  return builtIn ? { src: builtIn.photo, credit: builtIn.credit } : { src: safePhoto(question.photoUrl) };
}

function makeQuestions(topic, count) {
  const inventory = getAircraft(topic);
  let lineup = shuffle(inventory);
  if (topic === 'mix') {
    const jets = shuffle(getAircraft('jets'));
    const helicopters = shuffle(getAircraft('helicopters'));
    const pairs = jets.flatMap((jet, index) => shuffle([jet, helicopters[index]]));
    lineup = shuffle(pairs.slice(0, count));
  }
  return lineup.slice(0, count).map(item => {
    const alternatives = shuffle(getAircraft(item.type).filter(other => other.id !== item.id)).slice(0, 3);
    const choices = shuffle([item.name, ...alternatives.map(other => other.name)]);
    return { photoId: item.id, choices, correct: choices.indexOf(item.name), note: item.note, time: 20 };
  });
}

function action(label, name, className = 'subtle', symbol, id) {
  return '<button type="button" class="button ' + className + '" data-action="' + name + '"' + (id ? ' data-id="' + escapeHtml(id) + '"' : '') + '>' + (symbol ? icon(symbol) : '') + label + '</button>';
}

function switchView(name) {
  clearInterval(timer);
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
  if (focus) focusHeading();
}

function showCards() {
  main.querySelector('#cards').innerHTML = themes.map(theme => `
    <article class="card">
      <div class="card-image ${theme.id}">${theme.cover.map(id => `<img src="${escapeHtml(aircraft.find(item => item.id === id).photo)}" referrerpolicy="no-referrer" alt="">`).join('')}</div>
      <div class="card-body"><h3>${theme.title}</h3><p>${theme.description}</p>
        <div class="card-bottom"><span class="meta">${icon('list')} ${getAircraft(theme.id).length} questions</span>
        ${action('Play quiz', 'play', 'subtle', 'play', theme.id)}</div>
      </div>
    </article>`).join('');
}

function startQuiz(quiz) {
  switchView('game');
  game = { quiz, index: 0, score: 0, history: [], locked: false, deadline: 0 };
  renderQuestion();
}

function renderQuestion() {
  clearInterval(timer);
  clearTimeout(photoTimeout);
  game.locked = false;
  game.deadline = 0;
  const question = game.quiz.questions[game.index];
  const photo = questionPhoto(question);
  main.innerHTML = `<section class="workspace">
    ${action('Exit quiz', 'exit')}
    <div class="game-top"><strong>QUESTION ${game.index + 1} / ${game.quiz.questions.length}</strong><span class="meta">${game.score.toLocaleString()} pts</span><span class="timer" id="timer" aria-label="Time remaining">–</span></div>
    <div class="track" aria-hidden="true"><div id="bar"></div></div>
    <div class="panel game-question"><div class="eyebrow">${escapeHtml(game.quiz.title)}</div><h1>What is this?</h1>
      <div class="quiz-photo"><img id="question-photo" hidden alt="Aircraft to identify" referrerpolicy="no-referrer">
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
    image.hidden = false;
    main.querySelector('#photo-status').hidden = true;
    main.querySelectorAll('.answer').forEach(button => { button.disabled = false; });
    game.deadline = Date.now() + question.time * 1000;
    updateTimer();
    timer = setInterval(updateTimer, 150);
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

function remaining() {
  return Math.max(0, game.deadline - Date.now());
}

function updateTimer() {
  const time = remaining();
  const question = game.quiz.questions[game.index];
  main.querySelector('#timer').textContent = Math.ceil(time / 1000) + 's';
  main.querySelector('#bar').style.width = time / (question.time * 10) + '%';
  if (!time) answerQuestion(-1);
}

function answerQuestion(index) {
  if (game.locked || !game.deadline) return;
  const time = remaining();
  if (!time) index = -1;
  game.locked = true;
  clearInterval(timer);
  if (!time) {
    main.querySelector('#timer').textContent = '0s';
    main.querySelector('#bar').style.width = '0%';
  }

  const question = game.quiz.questions[game.index];
  const correct = index === question.correct;
  const points = correct ? Math.round(500 + 500 * time / (question.time * 1000)) : 0;
  game.score += points;
  game.history.push({ question, index, correct });
  main.querySelector('.game-top .meta').textContent = game.score.toLocaleString() + ' pts';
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
  const { credit } = questionPhoto(question);
  feedback.hidden = false;
  feedback.innerHTML = `<h2 tabindex="-1">${correct ? 'Correct! +' + points : index < 0 ? 'Time’s up' : 'Incorrect'}</h2>
    ${correct ? '' : `<p><strong>Correct answer</strong> · ${escapeHtml(question.choices[question.correct])}</p>`}
    <p><strong>Recognition clue</strong> · ${escapeHtml(question.note)}</p>
    ${credit ? `<p class="photo-credit"><a href="${escapeHtml(credit)}" target="_blank" rel="noopener noreferrer">Photo credit</a></p>` : ''}
    ${action(game.index + 1 === game.quiz.questions.length ? 'See results' : 'Next question', 'next', 'primary')}`;
  feedback.querySelector('h2').focus();
}

function renderResults() {
  switchView('results');
  const correct = game.history.filter(item => item.correct).length;
  main.innerHTML = `<section class="workspace">
    <div class="panel results"><h1 class="view-title">Quiz complete</h1><p>${escapeHtml(game.quiz.title)}</p>
      <div class="stats"><div class="stat"><b>${game.score.toLocaleString()}</b>Total points</div><div class="stat"><b>${correct} / ${game.history.length}</b>Correct answers</div></div>
      <div class="toolbar">${action('Play again', 'replay', 'primary', 'play')}${game.quiz.editorPreview ? action('Back to editor', 'back-editor') : action('Explore quizzes', 'home')}</div>
    </div>
    <ol class="review">${game.history.map(({ question, index, correct }, position) => `<li><strong>Question ${position + 1} · ${escapeHtml(question.choices[question.correct])}</strong>
      <p>${correct ? 'Correct' : index === -2 ? 'Photo unavailable' : index < 0 ? 'Time expired' : 'You chose ' + escapeHtml(question.choices[index])}</p>
      <p>${escapeHtml(question.note)}</p></li>`).join('')}</ol>
    </section>`;
  focusHeading();
}

function emptyQuestion() {
  return { photoId: '', photoUrl: '', choices: ['', '', '', ''], correct: 0, note: '', time: 20 };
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
        <label class="field">Topic<select id="topic">${[themes[2], themes[0], themes[1]].map(theme => `<option value="${theme.id}">${theme.title}</option>`).join('')}</select></label>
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
        ${aircraft.map(item => `<option value="${item.id}" ${item.id === question.photoId ? 'selected' : ''}>${item.name}</option>`).join('')}
      </select></label>
      <label class="field photo-url-field" ${question.photoId ? 'hidden' : ''}>Image URL<input type="url" class="photo-url" maxlength="1600" placeholder="https://…" value="${escapeHtml(question.photoUrl)}" ${question.photoId ? 'disabled' : 'required'}></label>
    </div>
    <fieldset><legend>Answers · Select the correct one</legend><div class="editor-grid">
    ${question.choices.map((choice, option) => `<div class="edit-option">
      <input type="radio" name="correct-${index}" value="${option}" aria-label="Mark answer ${'ABCD'[option]} correct" ${question.correct === option ? 'checked' : ''}>
      <label class="field">Answer ${'ABCD'[option]}<input class="choice" required maxlength="100" value="${escapeHtml(choice)}"></label></div>`).join('')}
    </div></fieldset>
    <div class="editor-grid">
      <label class="field">Recognition clue<textarea class="note" required maxlength="240" placeholder="e.g. Look for its twin tail booms.">${escapeHtml(question.note)}</textarea></label>
      <label class="field">Time per question<select class="time">${timeChoices.map(time => `<option value="${time}" ${time === question.time ? 'selected' : ''}>${time} seconds</option>`).join('')}</select></label>
    </div></section>`;
}

function captureDraft() {
  const form = main.querySelector('#editor');
  draft.title = form.elements.title.value.trim();
  draft.questions = Array.from(form.querySelectorAll('[data-question]'), section => ({
    photoId: section.querySelector('.photo-id').value,
    photoUrl: section.querySelector('.photo-url').value.trim(),
    choices: Array.from(section.querySelectorAll('.choice'), input => input.value.trim()),
    correct: Number(section.querySelector('input[type="radio"]:checked').value),
    note: section.querySelector('.note').value.trim(),
    time: Number(section.querySelector('.time').value)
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
  if (event.target.matches('.photo-id')) {
    const field = event.target.closest('.question-editor').querySelector('.photo-url-field');
    const useLibrary = Boolean(event.target.value);
    field.hidden = useLibrary;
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
      if (theme) startQuiz({ title: theme.title, questions: makeQuestions(id, getAircraft(id).length) });
      break;
    }
    case 'answer': answerQuestion(Number(index)); break;
    case 'retry-photo': renderQuestion(); break;
    case 'skip-photo':
      if (game.deadline || main.querySelector('#photo-controls').hidden) break;
      game.history.push({ question: game.quiz.questions[game.index], index: -2, correct: false });
      advanceQuestion();
      break;
    case 'next': advanceQuestion(); break;
    case 'replay': startQuiz(game.quiz); break;
    case 'exit':
      if (game.quiz.editorPreview) openEditor(game.quiz);
      else if (game.quiz.id) renderSaved();
      else renderHome();
      break;
    case 'back-editor': openEditor(game.quiz); break;
    case 'generate': {
      captureDraft();
      const topic = main.querySelector('#topic').value;
      const count = Number(main.querySelector('#count').value);
      const generated = makeQuestions(topic, count);
      const first = draft.questions[0];
      if (draft.questions.length === 1 && !first.photoId && !first.photoUrl && !first.note && first.choices.every(choice => !choice)) draft.questions = [];
      draft.questions.push(...generated);
      if (!draft.title) draft.title = themes.find(theme => theme.id === topic)?.title || 'Jets + Helicopters';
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
  if (view === 'game' && game.deadline && !game.locked && !event.altKey && !event.ctrlKey && !event.metaKey && /^[1-4]$/.test(event.key)) {
    answerQuestion(Number(event.key) - 1);
  }
});

renderHome(false);
