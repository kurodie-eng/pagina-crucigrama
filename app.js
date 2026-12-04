const WORDS = [
  {
    id: 1,
    number: 1,
    direction: 'down',
    answer: 'SCAMPI',
    row: 0,
    col: 9,
    clue: 'Método oficial de evaluación (Clases A, B y C) para determinar el nivel de madurez o capacidad.',
    explanation: 'SCAMPI (Standard CMMI Appraisal Method for Process Improvement) evalúa el grado de implementación de las prácticas.'
  },
  {
    id: 2,
    number: 2,
    direction: 'down',
    answer: 'ISACA',
    row: 1,
    col: 11,
    clue: 'Organización que administra el modelo CMMI desde su versión v2.0 (2018).',
    explanation: 'Bajo ISACA, CMMI v2.0 y v3.0 reforzaron la orientación al rendimiento empresarial, agilidad y valor de negocio.'
  },
  {
    id: 3,
    number: 3,
    direction: 'down',
    answer: 'OPTIMIZADO',
    row: 4,
    col: 6,
    clue: 'Nivel de madurez 5, enfocado en la mejora continua proactiva y prevención de defectos.',
    explanation: 'El Nivel 5 (Optimizado) emplea datos cuantitativos y análisis de causa raíz para prevenir defectos.'
  },
  {
    id: 4,
    number: 4,
    direction: 'across',
    answer: 'CAPACIDAD',
    row: 5,
    col: 4,
    clue: 'Representación de CMMI que evalúa el desempeño de áreas de práctica específicas de forma individual.',
    explanation: 'La representación por capacidad permite enfocar esfuerzos en las áreas que más lo requieren sin esperar a un nivel global.'
  },
  {
    id: 5,
    number: 5,
    direction: 'across',
    answer: 'DEFINIDO',
    row: 7,
    col: 3,
    clue: 'Nivel de madurez 3, donde la organización cuenta con procesos estándar documentados y adaptables (tailoring).',
    explanation: 'En el Nivel 3 (Definido) se gana consistencia transversal y reutilización de activos de proceso en toda la organización.'
  },
  {
    id: 6,
    number: 6,
    direction: 'down',
    answer: 'CMMI',
    row: 9,
    col: 0,
    clue: 'Marco de referencia de buenas prácticas para evaluar y mejorar procesos de desarrollo, entrega y mantenimiento.',
    explanation: 'CMMI (Capability Maturity Model Integration) define qué capacidades y prácticas deben estar presentes para un desempeño superior.'
  },
  {
    id: 7,
    number: 7,
    direction: 'across',
    answer: 'INICIAL',
    row: 9,
    col: 6,
    clue: 'Nivel de madurez 1, caracterizado por procesos ad hoc, informales y reactivos.',
    explanation: 'En el Nivel 1 (Inicial), el desempeño depende de esfuerzos heroicos individuales y la improvisación.'
  },
  {
    id: 8,
    number: 8,
    direction: 'across',
    answer: 'MADUREZ',
    row: 10,
    col: 0,
    clue: 'Representación de CMMI (niveles 1 a 5) que evalúa a la organización de forma integral mediante un nivel global.',
    explanation: 'La representación por madurez indica qué tan maduros y predecibles son los procesos de la organización en conjunto.'
  }
];

const ROWS = 14;
const COLS = 13;

let gridData = [];
let activeWord = null;
let lastHighlightedWordId = null;
let focusedCell = { row: null, col: null };
let solvedWords = new Set();

let mamboClicks = 0;
let mamboAppeared = false;
let verifyMissCount = 0;
let keyBuffer = '';
let activeEasterEggs = new Set();
let chadcenteActive = false;

const EASTER_EGGS = [
  { code: 'burritofresita', elId: 'ee-burrito' },
  { code: 'docenteburro', elId: 'ee-docente' },
  { code: 'enanoa', elId: 'ee-enano' }
];

const gridEl = document.getElementById('crossword-grid');
const btnVerifyEl = document.getElementById('btn-verify');
const cluesAcrossEl = document.getElementById('clues-across');
const cluesDownEl = document.getElementById('clues-down');
const activeClueTagEl = document.getElementById('active-clue-tag');
const activeClueTextEl = document.getElementById('active-clue-text');
const progressTextEl = document.getElementById('progress-text');
const progressBarEl = document.getElementById('progress-bar');
const feedbackToastEl = document.getElementById('feedback-toast');
const confettiCanvasEl = document.getElementById('confetti-canvas');
const mamboContainerEl = document.getElementById('mambo-container');
const mamboImgEl = document.getElementById('mambo-img');
const mamboGiantEl = document.getElementById('mambo-giant');
const floatingContainerEl = document.getElementById('floating-easter-eggs');
const explosionOverlayEl = document.getElementById('explosion-overlay');
const explosionVideoEl = document.getElementById('explosion-video');
const chadcenteOverlayEl = document.getElementById('chadcente-overlay');
const chadcenteVideoEl = document.getElementById('chadcente-video');

function init() {
  buildGridData();
  renderGrid();
  renderClues();
  updateProgress();

  btnVerifyEl.addEventListener('click', verifyAll);
  document.getElementById('btn-reset').addEventListener('click', resetGame);
  mamboContainerEl.addEventListener('click', handleMamboClick);
  explosionVideoEl.addEventListener('ended', () => {
    explosionOverlayEl.classList.add('hidden');
    explosionVideoEl.currentTime = 0;
    resetGame();
  });

  window.addEventListener('keydown', handleGlobalEasterEggInput);
  window.addEventListener('contextmenu', (e) => e.preventDefault());

  // Seleccionar la primera palabra por defecto
  selectWord(WORDS[0]);
}

function buildGridData() {
  gridData = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({
      letter: null,
      number: null,
      words: [],
      inputEl: null,
      cellEl: null
    }))
  );

  WORDS.forEach((word) => {
    for (let i = 0; i < word.answer.length; i++) {
      const r = word.direction === 'across' ? word.row : word.row + i;
      const c = word.direction === 'across' ? word.col + i : word.col;
      const cell = gridData[r][c];
      cell.letter = word.answer[i];
      cell.words.push(word);
      if (i === 0) {
        cell.number = word.number;
      }
    }
  });
}

function renderGrid() {
  gridEl.innerHTML = '';
  gridEl.style.gridTemplateColumns = `repeat(${COLS}, var(--cell-size))`;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cellInfo = gridData[r][c];
      const cellEl = document.createElement('div');
      cellEl.className = cellInfo.letter ? 'cell active-cell' : 'cell empty';

      if (cellInfo.letter) {
        if (cellInfo.number !== null) {
          const numSpan = document.createElement('span');
          numSpan.className = 'cell-number';
          numSpan.textContent = cellInfo.number;
          cellEl.appendChild(numSpan);
        }

        const input = document.createElement('input');
        input.type = 'text';
        input.maxLength = 1;
        input.className = 'cell-input';
        input.dataset.row = r;
        input.dataset.col = c;
        input.setAttribute('aria-label', `Fila ${r + 1}, Columna ${c + 1}`);

        input.addEventListener('focus', () => handleCellFocus(r, c));
        input.addEventListener('click', () => handleCellClick(r, c));
        input.addEventListener('input', (e) => handleInput(e, r, c));
        input.addEventListener('keydown', (e) => handleKeyDown(e, r, c));

        cellEl.appendChild(input);
        cellInfo.inputEl = input;
      }

      cellInfo.cellEl = cellEl;
      gridEl.appendChild(cellEl);
    }
  }
}

function renderClues() {
  cluesAcrossEl.innerHTML = '';
  cluesDownEl.innerHTML = '';

  WORDS.forEach((word) => {
    const li = document.createElement('li');
    li.className = 'clue-item';
    li.id = `clue-${word.id}`;

    const header = document.createElement('div');
    header.className = 'clue-item-header';
    header.innerHTML = `<span>${word.number}. ${word.direction === 'across' ? 'Horizontal' : 'Vertical'}</span><span>${word.answer.length} letras</span>`;

    const text = document.createElement('p');
    text.textContent = word.clue;

    const explanation = document.createElement('p');
    explanation.className = 'clue-explanation hidden';
    explanation.id = `explanation-${word.id}`;
    explanation.textContent = word.explanation;

    li.appendChild(header);
    li.appendChild(text);
    li.appendChild(explanation);

    li.addEventListener('click', () => selectWord(word));

    if (word.direction === 'across') {
      cluesAcrossEl.appendChild(li);
    } else {
      cluesDownEl.appendChild(li);
    }
  });
}

function handleCellFocus(r, c) {
  focusedCell = { row: r, col: c };
  const cellWords = gridData[r][c].words;
  if (!activeWord || !cellWords.includes(activeWord)) {
    activeWord = cellWords[0];
  }
  updateHighlights();
}

function handleCellClick(r, c) {
  const cellWords = gridData[r][c].words;
  if (focusedCell.row === r && focusedCell.col === c && cellWords.length > 1) {
    const nextIdx = (cellWords.indexOf(activeWord) + 1) % cellWords.length;
    activeWord = cellWords[nextIdx];
    updateHighlights();
  }
}

function selectWord(word) {
  activeWord = word;
  focusedCell = { row: word.row, col: word.col };
  gridData[word.row][word.col].inputEl.focus();
  updateHighlights();
}

function handleInput(e, r, c) {
  const val = e.target.value.replace(/[^a-zA-ZñÑ]/g, '').toUpperCase();
  e.target.value = val;
  gridData[r][c].cellEl.classList.remove('incorrect');

  if (val && activeWord) {
    moveNextInWord(r, c);
  }
}

function handleKeyDown(e, r, c) {
  if (!e.ctrlKey && !e.altKey && !e.metaKey && /^[a-zA-ZñÑ]$/.test(e.key)) {
    e.preventDefault();
    if (!e.target.readOnly) {
      e.target.value = e.key.toUpperCase();
      gridData[r][c].cellEl.classList.remove('incorrect');
    }
    if (activeWord) {
      moveNextInWord(r, c);
    }
    return;
  }

  if (e.key === 'Backspace') {
    if (!e.target.value && activeWord) {
      e.preventDefault();
      movePrevInWord(r, c);
    } else {
      gridData[r][c].cellEl.classList.remove('incorrect');
    }
    return;
  }

  const moves = {
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1]
  };

  if (moves[e.key]) {
    e.preventDefault();
    const [dr, dc] = moves[e.key];
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && gridData[nr][nc].inputEl) {
      gridData[nr][nc].inputEl.focus();
    }
  }
}

function moveNextInWord(r, c) {
  const dr = activeWord.direction === 'down' ? 1 : 0;
  const dc = activeWord.direction === 'across' ? 1 : 0;
  const nr = r + dr;
  const nc = c + dc;

  if (
    nr < ROWS &&
    nc < COLS &&
    gridData[nr][nc].words.includes(activeWord)
  ) {
    gridData[nr][nc].inputEl.focus();
  }
}

function movePrevInWord(r, c) {
  const dr = activeWord.direction === 'down' ? -1 : 0;
  const dc = activeWord.direction === 'across' ? -1 : 0;
  const nr = r + dr;
  const nc = c + dc;

  if (
    nr >= 0 &&
    nc >= 0 &&
    gridData[nr][nc].words.includes(activeWord)
  ) {
    gridData[nr][nc].inputEl.focus();
  }
}

function updateHighlights() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = gridData[r][c];
      if (!cell.cellEl) continue;
      cell.cellEl.classList.remove('in-word', 'focused');
      if (activeWord && cell.words.includes(activeWord)) {
        cell.cellEl.classList.add('in-word');
      }
      if (focusedCell.row === r && focusedCell.col === c) {
        cell.cellEl.classList.add('focused');
      }
    }
  }

  document.querySelectorAll('.clue-item').forEach((el) => el.classList.remove('active'));
  if (activeWord) {
    const clueEl = document.getElementById(`clue-${activeWord.id}`);
    if (clueEl) {
      clueEl.classList.add('active');
      const isStackedLayout = window.matchMedia('(max-width: 900px)').matches;
      if (!isStackedLayout && lastHighlightedWordId !== activeWord.id) {
        clueEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
    lastHighlightedWordId = activeWord.id;
    const dirLabel = activeWord.direction === 'across' ? 'Horizontal' : 'Vertical';
    activeClueTagEl.textContent = `${activeWord.number}. ${dirLabel} (${activeWord.answer.length} letras)`;
    activeClueTextEl.textContent = activeWord.clue;
  } else {
    lastHighlightedWordId = null;
  }
}

function checkMamboEasterEgg() {
  const filled = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = gridData[r][c];
      if (cell.inputEl && cell.inputEl.value) {
        filled.push({ r, c, letter: cell.inputEl.value.toUpperCase() });
      }
    }
  }

  if (filled.length !== 5) return false;
  if (filled.map((item) => item.letter).join('') !== 'MAMBO') return false;

  const isHorizontal = filled.every(
    (item, idx) => item.r === filled[0].r && item.c === filled[0].c + idx
  );
  const isVertical = filled.every(
    (item, idx) => item.c === filled[0].c && item.r === filled[0].r + idx
  );

  return isHorizontal || isVertical;
}

function verifyAll() {
  if (!mamboAppeared && checkMamboEasterEgg()) {
    mamboAppeared = true;
    verifyMissCount = 0;
    btnVerifyEl.textContent = 'Verificar respuestas';
    showToast('¡Mambo invocada!', 'success');
    showMambo();
    return;
  }

  let newlySolved = 0;
  let hasErrors = false;

  WORDS.forEach((word) => {
    let isWordCorrect = true;
    let isWordFilled = true;

    for (let i = 0; i < word.answer.length; i++) {
      const r = word.direction === 'across' ? word.row : word.row + i;
      const c = word.direction === 'across' ? word.col + i : word.col;
      const cell = gridData[r][c];
      const val = cell.inputEl.value.toUpperCase();

      if (!val) {
        isWordFilled = false;
        isWordCorrect = false;
      } else if (val !== word.answer[i]) {
        isWordCorrect = false;
        hasErrors = true;
        cell.cellEl.classList.add('incorrect');
      }
    }

    if (isWordCorrect && isWordFilled) {
      if (!solvedWords.has(word.id)) {
        solvedWords.add(word.id);
        newlySolved++;
      }
      markWordSolved(word);
    }
  });

  updateProgress();

  if (solvedWords.size === WORDS.length) {
    showToast('¡Excelente! Completaste todas las palabras correctamente.', 'success');
    launchConfetti();
    if (!mamboAppeared) {
      if (Math.random() < 0.5) {
        mamboAppeared = true;
        verifyMissCount = 0;
        btnVerifyEl.textContent = 'Verificar respuestas';
        showMambo();
      } else {
        verifyMissCount++;
        btnVerifyEl.textContent = 'Verificar respuestas...' + '?'.repeat(verifyMissCount);
      }
    }
  } else if (hasErrors) {
    showToast('Algunas letras marcadas en rojo no coinciden. ¡Inténtalo de nuevo!', 'error');
  } else if (newlySolved > 0) {
    showToast(`¡Bien hecho! Validaste ${newlySolved} palabra(s) correcta(s).`, 'success');
  } else {
    showToast('Completa las casillas restantes y vuelve a verificar.', 'info');
  }
}

function markWordSolved(word) {
  for (let i = 0; i < word.answer.length; i++) {
    const r = word.direction === 'across' ? word.row : word.row + i;
    const c = word.direction === 'across' ? word.col + i : word.col;
    const cell = gridData[r][c];
    cell.cellEl.classList.remove('incorrect');
    cell.cellEl.classList.add('correct');
    cell.inputEl.readOnly = true;
  }

  const clueEl = document.getElementById(`clue-${word.id}`);
  const expEl = document.getElementById(`explanation-${word.id}`);
  if (clueEl) clueEl.classList.add('solved');
  if (expEl) expEl.classList.remove('hidden');
}

function updateProgress() {
  const total = WORDS.length;
  const count = solvedWords.size;
  progressTextEl.textContent = `${count} / ${total}`;
  progressBarEl.style.width = `${(count / total) * 100}%`;
}

function showToast(message, type) {
  feedbackToastEl.textContent = message;
  feedbackToastEl.className = `feedback-toast ${type}`;
}

function resetGame() {
  solvedWords.clear();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = gridData[r][c];
      if (cell.inputEl) {
        cell.inputEl.value = '';
        cell.inputEl.readOnly = false;
        cell.cellEl.classList.remove('correct', 'incorrect');
      }
    }
  }

  document.querySelectorAll('.clue-item').forEach((el) => el.classList.remove('solved'));
  document.querySelectorAll('.clue-explanation').forEach((el) => el.classList.add('hidden'));
  feedbackToastEl.classList.add('hidden');
  mamboContainerEl.classList.add('hidden');
  mamboGiantEl.classList.add('hidden');
  floatingContainerEl.classList.remove('ee-converge');
  EASTER_EGGS.forEach(({ elId }) => {
    document.getElementById(elId).classList.add('hidden');
  });
  activeEasterEggs.clear();
  keyBuffer = '';
  chadcenteActive = false;
  mamboClicks = 0;
  mamboAppeared = false;
  verifyMissCount = 0;
  btnVerifyEl.textContent = 'Verificar respuestas';
  updateProgress();
  selectWord(WORDS[0]);
}

function handleGlobalEasterEggInput(e) {
  if (chadcenteActive || e.ctrlKey || e.altKey || e.metaKey) return;
  if (!/^[a-zA-Z]$/.test(e.key)) return;

  keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-30);

  EASTER_EGGS.forEach(({ code, elId }) => {
    if (keyBuffer.endsWith(code) && !activeEasterEggs.has(code)) {
      activeEasterEggs.add(code);
      document.getElementById(elId).classList.remove('hidden');
      keyBuffer = '';

      if (activeEasterEggs.size === EASTER_EGGS.length) {
        triggerChadcenteSequence();
      }
    }
  });
}

function triggerChadcenteSequence() {
  chadcenteActive = true;

  // Esperar 1 segundo tras aparecer la tercera imagen antes de girar en el centro
  setTimeout(() => {
    floatingContainerEl.classList.add('ee-converge');

    // Girar en el centro brevemente y pasar al video chadcente
    setTimeout(() => {
      chadcenteOverlayEl.classList.remove('hidden');
      chadcenteVideoEl.currentTime = 0;
      chadcenteVideoEl.play().catch(() => {});

      setTimeout(() => {
        mamboGiantEl.classList.remove('hidden');
        playSaturatedMamboSfx();

        setTimeout(() => {
          chadcenteVideoEl.pause();
          chadcenteVideoEl.currentTime = 0;
          chadcenteOverlayEl.classList.add('hidden');
          mamboGiantEl.classList.add('hidden');
          resetGame();
        }, 2200);
      }, 7000);
    }, 1400);
  }, 1000);
}

function playSaturatedMamboSfx() {
  try {
    const audio = new Audio('src/sfx/Mambo.m4a');
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const source = ctx.createMediaElementSource(audio);

    const shaper = ctx.createWaveShaper();
    const nSamples = 44100;
    const curve = new Float32Array(nSamples);
    const amount = 80;
    for (let i = 0; i < nSamples; i++) {
      const x = (i * 2) / nSamples - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    shaper.curve = curve;
    shaper.oversample = '4x';

    const gain = ctx.createGain();
    gain.gain.value = 3.5;

    source.connect(shaper);
    shaper.connect(gain);
    gain.connect(ctx.destination);

    audio.play().catch(() => {});
  } catch {
    playMamboSfx();
  }
}

function showMambo() {
  mamboClicks = 0;
  mamboImgEl.style.filter = '';
  mamboContainerEl.classList.remove('hidden');
  mamboContainerEl.classList.add('mambo-fast');
  playMamboSfx();
  setTimeout(() => {
    mamboContainerEl.classList.remove('mambo-fast');
  }, 3000);
}

function playMamboSfx() {
  const audio = new Audio('src/sfx/Mambo.m4a');
  audio.play().catch(() => {});
}

function handleMamboClick() {
  mamboClicks++;
  mamboContainerEl.classList.remove('mambo-pop');
  void mamboContainerEl.offsetWidth;
  mamboContainerEl.classList.add('mambo-pop');
  playMamboSfx();

  const intensity = Math.min(mamboClicks / 10, 1);
  mamboImgEl.style.filter = `sepia(${intensity}) saturate(${1 + intensity * 6}) hue-rotate(-50deg)`;

  if (mamboClicks > 10) {
    mamboContainerEl.classList.add('hidden');
    explosionOverlayEl.classList.remove('hidden');
    explosionVideoEl.currentTime = 0;
    explosionVideoEl.play().catch(() => {});
  }
}

function launchConfetti() {
  confettiCanvasEl.classList.remove('hidden');
  const ctx = confettiCanvasEl.getContext('2d');
  confettiCanvasEl.width = window.innerWidth;
  confettiCanvasEl.height = window.innerHeight;

  const colors = ['#2563eb', '#16a34a', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];
  const pieces = Array.from({ length: 280 }, () => ({
    x: Math.random() * confettiCanvasEl.width,
    y: Math.random() * -confettiCanvasEl.height,
    w: Math.random() * 10 + 6,
    h: Math.random() * 6 + 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    vy: Math.random() * 3 + 2.5,
    vx: (Math.random() - 0.5) * 2.5,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.2
  }));

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, confettiCanvasEl.width, confettiCanvasEl.height);
    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frame++;
    if (frame < 180) {
      requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, confettiCanvasEl.width, confettiCanvasEl.height);
      confettiCanvasEl.classList.add('hidden');
    }
  }
  requestAnimationFrame(draw);
}

document.addEventListener('DOMContentLoaded', init);
