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

const aircraft = {
  modern: [
    ['Raptor', 'F-22', 'Look for broad diamond-shaped wings and two outward-canted tail fins.'],
    ['Fighting Falcon', 'F-16', 'Look for a single tail fin, bubble canopy, and an oval air intake directly below the cockpit.'],
    ['Lightning II', 'F-35', 'Look for a single exhaust, two canted tail fins, and trapezoidal wings.'],
    ['Eagle', 'F-15', 'Look for two upright tail fins and large rectangular intakes beside the fuselage.'],
    ['Thunderbolt II', 'A-10', 'Look for straight wings and two round engines mounted high behind the cockpit.'],
    ['Spirit', 'B-2', 'Look for a broad flying-wing silhouette with a sawtooth trailing edge and no vertical tail.']
  ],
  wwii: [
    ['Spitfire', 'Supermarine', 'Look for the smooth elliptical wing outline and rounded wing tips.'],
    ['Mustang', 'P-51', 'Look for the large radiator scoop on the underside behind the cockpit.'],
    ['Lightning', 'P-38', 'Look for two long tail booms with a cockpit pod between them.'],
    ['Flying Fortress', 'B-17', 'Look for four radial engines and one tall tail fin on a conventional fuselage.'],
    ['Zero', 'A6M', 'Look for a rounded radial-engine cowling, framed cockpit canopy, and long gently tapered wings.'],
    ['Warhawk', 'P-40', 'Look for the deep chin radiator intake below the nose.']
  ],
  cold: [
    ['Blackbird', 'SR-71', 'Look for a long pointed nose and two large engine nacelles set well out on its delta wings.'],
    ['Dragon Lady', 'U-2', 'Look for exceptionally long, narrow wings and a single fuselage-mounted engine.'],
    ['Phantom II', 'F-4', 'Look for upturned wing tips and tailplanes angled downward.'],
    ['Sabre', 'F-86', 'Look for swept wings and a large oval intake in the nose.'],
    ['Starfighter', 'F-104', 'Look for very short wings, a long narrow fuselage, and a high T-tail.'],
    ['Stratofortress', 'B-52', 'Look for swept wings and eight engines grouped into four underwing pods.']
  ]
};

const themes = [
  { id: 'modern', label: 'Modern', title: 'Modern Military Jets', description: 'Identify modern jets by their distinctive features.' },
  { id: 'wwii', label: 'WWII', title: 'WWII Warbirds', description: 'Explore the legendary aircraft of the Second World War.' },
  { id: 'cold', label: 'Cold War', title: 'Cold War Icons', description: 'Test your knowledge of the aircraft that defined the jet age.' }
];

const recognitionPrompts = {
  'F-22': 'Which jet has broad diamond-shaped wings and two outward-canted tail fins?',
  'F-16': 'Which jet has a bubble canopy, a single tail fin, and an intake below the cockpit?',
  'F-35': 'Which jet has two canted tail fins and just one exhaust?',
  'F-15': 'Which jet has two upright tail fins and boxy side intakes?',
  'A-10': 'Which jet has straight wings and engines mounted high behind the cockpit?',
  'B-2': 'Which aircraft has a flying-wing silhouette and a sawtooth trailing edge?',
  Supermarine: 'Which WWII fighter is famous for its elliptical wings?',
  'P-51': 'Which WWII fighter has a prominent radiator scoop behind the cockpit?',
  'P-38': 'Which WWII fighter has twin tail booms and a central cockpit pod?',
  'B-17': 'Which WWII aircraft has four radial engines and a tall single tail fin?',
  A6M: 'Which WWII fighter pairs a rounded radial-engine cowling with gently tapered wings?',
  'P-40': 'Which WWII fighter is recognizable by its deep chin intake?',
  'SR-71': 'Which aircraft has a long pointed nose and large nacelles on a delta wing?',
  'U-2': 'Which reconnaissance aircraft has exceptionally long, glider-like wings?',
  'F-4': 'Which jet has upturned wing tips and downward-angled tailplanes?',
  'F-86': 'Which early swept-wing jet has an oval intake in its nose?',
  'F-104': 'Which jet has unusually short wings and a high T-tail?',
  'B-52': 'Which aircraft has eight engines in four underwing pods?'
};

const timeChoices = [10, 15, 20, 30, 45, 60];
const main = document.querySelector('#main');
const storageKey = 'flightdeck.quizzes.v1';
let saved = readSaved();
let view = '';
let game;
let timer;
let draft;
let filter = 'all';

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

function fullName(name, code) {
  return code === 'Supermarine' ? name : code + ' ' + name;
}

function makeQuestions(topic, count) {
  const inventory = topic === 'mix' ? Object.values(aircraft).flat() : aircraft[topic];
  return shuffle(inventory).slice(0, count).map(([name, code, note]) => {
    const answer = fullName(name, code);
    const alternatives = shuffle(inventory.filter(([, other]) => other !== code)).slice(0, 3);
    const choices = shuffle([answer, ...alternatives.map(([otherName, otherCode]) => fullName(otherName, otherCode))]);
    return { prompt: recognitionPrompts[code], choices, correct: choices.indexOf(answer), note, time: 20 };
  });
}

function action(label, name, className = 'subtle', symbol, id) {
  return '<button type="button" class="button ' + className + '" data-action="' + name + '"' + (id ? ' data-id="' + escapeHtml(id) + '"' : '') + '>' + (symbol ? icon(symbol) : '') + label + '</button>';
}

function switchView(name) {
  clearInterval(timer);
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
  main.querySelectorAll('[data-filter]').forEach(button => {
    const selected = filter === button.dataset.filter;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', selected);
  });
  main.querySelector('#cards').innerHTML = themes.filter(theme => filter === 'all' || filter === theme.id).map(theme => `
    <article class="card">
      <div class="card-image ${theme.id}"><span class="category">${theme.label.toUpperCase()}</span></div>
      <div class="card-body"><h3>${theme.title}</h3><p>${theme.description}</p>
        <div class="card-bottom"><span class="meta">${icon('list')} ${aircraft[theme.id].length} questions</span>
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
  game.locked = false;
  const question = game.quiz.questions[game.index];
  game.deadline = Date.now() + question.time * 1000;
  main.innerHTML = `<section class="workspace">
    ${action('Exit quiz', 'exit')}
    <div class="game-top"><strong>QUESTION ${game.index + 1} / ${game.quiz.questions.length}</strong><span class="meta">${game.score.toLocaleString()} pts</span><span class="timer" id="timer" aria-label="Time remaining"></span></div>
    <div class="track" aria-hidden="true"><div id="bar"></div></div>
    <div class="panel game-question"><div class="eyebrow">${escapeHtml(game.quiz.title)}</div><h1>${escapeHtml(question.prompt)}</h1></div>
    <div class="answers">${question.choices.map((choice, index) => `<button class="answer" data-action="answer" data-index="${index}"><span aria-hidden="true">${'ABCD'[index]}</span>${escapeHtml(choice)}</button>`).join('')}</div>
    <div id="feedback" class="panel feedback" hidden></div></section>`;
  focusHeading();
  updateTimer();
  timer = setInterval(updateTimer, 150);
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
  if (game.locked) return;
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
  feedback.hidden = false;
  feedback.innerHTML = `<h2 tabindex="-1">${correct ? 'Correct! +' + points : index < 0 ? 'Time’s up' : 'Incorrect'}</h2>
    ${correct ? '' : `<p><strong>Correct answer</strong> · ${escapeHtml(question.choices[question.correct])}</p>`}
    <p><strong>Recognition clue</strong> · ${escapeHtml(question.note)}</p>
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
    <ol class="review">${game.history.map(({ question, index, correct }) => `<li><strong>${escapeHtml(question.prompt)}</strong>
      <p>${correct ? 'Correct' : index < 0 ? 'Time expired' : 'You chose ' + escapeHtml(question.choices[index])} · ${escapeHtml(question.choices[question.correct])}</p>
      <p>${escapeHtml(question.note)}</p></li>`).join('')}</ol>
    </section>`;
  focusHeading();
}

function emptyQuestion() {
  return { prompt: '', choices: ['', '', '', ''], correct: 0, note: '', time: 20 };
}

function openEditor(quiz) {
  switchView('create');
  draft = quiz ? { id: quiz.id, title: quiz.title, questions: structuredClone(quiz.questions) } : { title: '', questions: [emptyQuestion()] };
  renderEditor(true);
}

function renderEditor(focus = false) {
  main.innerHTML = `<section class="workspace">
    <div class="view-head"><div><h1 class="view-title">${draft.id ? 'Edit quiz' : 'Create a quiz'}</h1>
    <p class="lede">Generate a round from the aircraft library or write your own questions.</p></div></div>
    <div class="panel"><h2>Generate questions</h2>
      <div class="editor-grid">
        <label class="field">Topic<select id="topic"><option value="mix">All eras</option>${themes.map(theme => `<option value="${theme.id}">${theme.title}</option>`).join('')}</select></label>
        <label class="field">Questions<select id="count"><option value="4">4</option><option value="6" selected>6</option><option value="10">10</option><option value="18">18</option></select></label>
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
    <label class="field">Question<input class="prompt" required maxlength="200" value="${escapeHtml(question.prompt)}"></label>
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
    prompt: section.querySelector('.prompt').value.trim(),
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
  if (event.target.id !== 'topic') return;
  const count = main.querySelector('#count');
  const maximum = event.target.value === 'mix' ? 18 : aircraft[event.target.value].length;
  Array.from(count.options).forEach(option => { option.disabled = Number(option.value) > maximum; });
  if (Number(count.value) > maximum) count.value = String(maximum);
});

main.addEventListener('submit', event => {
  if (event.target.id !== 'editor') return;
  event.preventDefault();
  captureDraft();
  const message = main.querySelector('#editor-message');
  if (!draft.title || draft.questions.some(q => !q.prompt || !q.note || q.choices.some(choice => !choice))) {
    message.textContent = 'Complete the title, questions, answers, and recognition clues.';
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
  if (button.dataset.filter) {
    filter = button.dataset.filter;
    showCards();
    return;
  }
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
      startQuiz({ title: theme?.title || 'Aircraft Mix', questions: makeQuestions(id, id === 'mix' ? 8 : 6) });
      break;
    }
    case 'answer': answerQuestion(Number(index)); break;
    case 'next':
      game.index++;
      if (game.index >= game.quiz.questions.length) renderResults();
      else renderQuestion();
      break;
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
      if (draft.questions.length === 1 && !first.prompt && !first.note && first.choices.every(choice => !choice)) draft.questions = [];
      draft.questions.push(...generated);
      if (!draft.title) draft.title = themes.find(theme => theme.id === topic)?.title || 'Aircraft Mix';
      renderEditor();
      main.querySelector('#editor-message').textContent = generated.length + ' questions added.';
      main.querySelector('[data-question="' + (draft.questions.length - generated.length) + '"] .prompt').focus();
      break;
    }
    case 'add':
      captureDraft();
      draft.questions.push(emptyQuestion());
      renderEditor();
      main.querySelector('[data-question="' + (draft.questions.length - 1) + '"] .prompt').focus();
      break;
    case 'remove':
      captureDraft();
      draft.questions.splice(Number(id), 1);
      renderEditor();
      main.querySelector('[data-question="' + Math.min(Number(id), draft.questions.length - 1) + '"] .prompt').focus();
      break;
  }
});

document.addEventListener('keydown', event => {
  if (view === 'game' && !game.locked && !event.altKey && !event.ctrlKey && !event.metaKey && /^[1-4]$/.test(event.key)) {
    answerQuestion(Number(event.key) - 1);
  }
});

renderHome(false);
