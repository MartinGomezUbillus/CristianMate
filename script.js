// ===== NIVELES PREESTABLECIDOS =====
const PRESETS = {
  nivel1: {
    label: 'Nivel 1 · Fácil',
    targetCount: 10,
    config: {
      add: { enabled: true, terms: 2, digits: 1 },
      sub: { enabled: true, allowNegative: false, digits: 1 },
      mul: { enabled: false, useSigns: false, factors: 2, digits: 1 },
      div: { enabled: false, mode: 'exact', digits: 1 }
    }
  },
  nivel2: {
    label: 'Nivel 2 · Medio',
    targetCount: 15,
    config: {
      add: { enabled: true, terms: 2, digits: 2 },
      sub: { enabled: true, allowNegative: false, digits: 2 },
      mul: { enabled: true, useSigns: false, factors: 2, digits: 1 },
      div: { enabled: true, mode: 'exact', digits: 1 }
    }
  },
  nivel3: {
    label: 'Nivel 3 · Difícil',
    targetCount: 15,
    config: {
      add: { enabled: true, terms: 3, digits: 2 },
      sub: { enabled: true, allowNegative: true, digits: 2 },
      mul: { enabled: true, useSigns: false, factors: 2, digits: 2 },
      div: { enabled: true, mode: 'exact', digits: 2 }
    }
  },
  nivel4: {
    label: 'Nivel 4 · Experto',
    targetCount: 20,
    config: {
      add: { enabled: true, terms: 3, digits: 3 },
      sub: { enabled: true, allowNegative: true, digits: 3 },
      mul: { enabled: true, useSigns: true, factors: 3, digits: 2 },
      div: { enabled: true, mode: 'decimal', digits: 2 }
    }
  },
  cristian: {
    label: '⭐ Nivel Cristian',
    targetCount: 10,
    config: {
      add: { enabled: true, terms: 3, digits: 3 },
      sub: { enabled: true, allowNegative: false, digits: 3 },
      mul: { enabled: true, useSigns: false, factors: 2, digits: 2 },
      div: { enabled: false, mode: 'exact', digits: 1 }
    }
  }
};

// ===== ESTADO DE LA APLICACIÓN =====
const state = {
  activePreset: 'cristian',
  modeLabel: '⭐ Nivel Cristian',
  targetCount: 10,
  config: structuredClone(PRESETS.cristian.config),

  exercises: [],          // Lista de ejercicios de la ronda actual
  currentIndex: 0,        // Índice actual (permite avanzar y retroceder)
  mistakesCount: 0,       // Cantidad total de errores cometidos
  feedbackTimer: null,
  isWaiting: false,
  soundEnabled: true
};

// ===== ELEMENTOS DEL DOM =====
const screens = {
  setup: document.getElementById('screen-setup'),
  practice: document.getElementById('screen-practice'),
  finish: document.getElementById('screen-finish')
};

const presetButtons = document.querySelectorAll('.preset-btn');

const opCards = {
  add: document.getElementById('op-card-add'),
  sub: document.getElementById('op-card-sub'),
  mul: document.getElementById('op-card-mul'),
  div: document.getElementById('op-card-div')
};

const opToggles = {
  add: document.getElementById('toggle-add'),
  sub: document.getElementById('toggle-sub'),
  mul: document.getElementById('toggle-mul'),
  div: document.getElementById('toggle-div')
};

const qtyButtons = document.querySelectorAll('.qty-btn');
const customQtyInput = document.getElementById('custom-qty');
const setupError = document.getElementById('setup-error');
const btnStart = document.getElementById('btn-start');

// Pantalla práctica
const btnBack = document.getElementById('btn-back');
const practiceModeLabel = document.getElementById('practice-mode-label');
const btnSound = document.getElementById('btn-sound');
const progressText = document.getElementById('progress-text');
const mistakesText = document.getElementById('mistakes-text');
const progressFill = document.getElementById('progress-fill');

const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const exerciseCounter = document.getElementById('exercise-counter');
const exerciseDots = document.getElementById('exercise-dots');

const exerciseCard = document.getElementById('exercise-card');
const paperTip = document.getElementById('paper-tip');
const questionDisplay = document.getElementById('question-display');
const answerForm = document.getElementById('answer-form');
const btnToggleSign = document.getElementById('btn-toggle-sign');
const answerInput = document.getElementById('answer-input');
const btnCheck = document.getElementById('btn-check');
const solvedBanner = document.getElementById('solved-banner');
const feedbackBox = document.getElementById('feedback-box');

// Pantalla final
const confettiContainer = document.getElementById('confetti-container');
const finishSubtitle = document.getElementById('finish-subtitle');
const statCompleted = document.getElementById('stat-completed');
const statMistakes = document.getElementById('stat-mistakes');
const btnRepeatRound = document.getElementById('btn-repeat-round');
const btnConfig = document.getElementById('btn-config');

// ===== NAVEGACIÓN DE PANTALLAS =====
function showScreen(name) {
  Object.values(screens).forEach((el) => el.classList.remove('active'));
  screens[name].classList.add('active');
}

// ===== CONFIGURACIÓN Y PRESETS (PANTALLA 1) =====
function applyPreset(presetKey) {
  const preset = PRESETS[presetKey];
  if (!preset) return;

  state.activePreset = presetKey;
  state.modeLabel = preset.label;
  state.targetCount = preset.targetCount;
  state.config = structuredClone(preset.config);

  syncSetupUI();
  setupError.hidden = true;
}

function markAsCustom() {
  state.activePreset = null;
  state.modeLabel = 'Personalizado';
  presetButtons.forEach((btn) => btn.classList.remove('active'));
  setupError.hidden = true;
}

function setActiveChip(groupSelector, value) {
  const strVal = String(value);
  document.querySelectorAll(`${groupSelector} .chip-btn`).forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.value === strVal);
  });
}

function syncSetupUI() {
  presetButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === state.activePreset);
  });

  ['add', 'sub', 'mul', 'div'].forEach((op) => {
    const enabled = state.config[op].enabled;
    opToggles[op].checked = enabled;
    opCards[op].classList.toggle('active', enabled);
  });

  setActiveChip('#add-terms-group', state.config.add.terms);
  setActiveChip('#add-digits-group', state.config.add.digits);

  setActiveChip('#sub-neg-group', state.config.sub.allowNegative);
  setActiveChip('#sub-digits-group', state.config.sub.digits);

  setActiveChip('#mul-signs-group', state.config.mul.useSigns);
  setActiveChip('#mul-factors-group', state.config.mul.factors);
  setActiveChip('#mul-digits-group', state.config.mul.digits);

  setActiveChip('#div-mode-group', state.config.div.mode);
  setActiveChip('#div-digits-group', state.config.div.digits);

  const standardQtys = [10, 15, 20];
  if (standardQtys.includes(state.targetCount)) {
    qtyButtons.forEach((btn) => {
      btn.classList.toggle('active', parseInt(btn.dataset.qty, 10) === state.targetCount);
    });
    customQtyInput.value = '';
  } else {
    qtyButtons.forEach((btn) => btn.classList.remove('active'));
    customQtyInput.value = state.targetCount;
  }
}

presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    applyPreset(btn.dataset.preset);
  });
});

['add', 'sub', 'mul', 'div'].forEach((op) => {
  opToggles[op].addEventListener('change', () => {
    state.config[op].enabled = opToggles[op].checked;
    opCards[op].classList.toggle('active', state.config[op].enabled);
    markAsCustom();
  });
});

function bindChipGroup(selector, onChange) {
  const buttons = document.querySelectorAll(`${selector} .chip-btn`);
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      onChange(btn.dataset.value);
      markAsCustom();
    });
  });
}

bindChipGroup('#add-terms-group', (v) => { state.config.add.terms = parseInt(v, 10); });
bindChipGroup('#add-digits-group', (v) => { state.config.add.digits = parseInt(v, 10); });

bindChipGroup('#sub-neg-group', (v) => { state.config.sub.allowNegative = (v === 'true'); });
bindChipGroup('#sub-digits-group', (v) => { state.config.sub.digits = parseInt(v, 10); });

bindChipGroup('#mul-signs-group', (v) => { state.config.mul.useSigns = (v === 'true'); });
bindChipGroup('#mul-factors-group', (v) => { state.config.mul.factors = parseInt(v, 10); });
bindChipGroup('#mul-digits-group', (v) => { state.config.mul.digits = parseInt(v, 10); });

bindChipGroup('#div-mode-group', (v) => { state.config.div.mode = v; });
bindChipGroup('#div-digits-group', (v) => { state.config.div.digits = parseInt(v, 10); });

qtyButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    qtyButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    customQtyInput.value = '';
    state.targetCount = parseInt(btn.dataset.qty, 10);
    markAsCustom();
  });
});

customQtyInput.addEventListener('input', () => {
  const value = parseInt(customQtyInput.value, 10);
  if (!isNaN(value) && value > 0) {
    qtyButtons.forEach((b) => b.classList.remove('active'));
    state.targetCount = Math.min(value, 100);
    markAsCustom();
  }
});

btnStart.addEventListener('click', () => {
  const enabledOps = getEnabledOperations();
  if (enabledOps.length === 0) {
    showSetupError('Activa al menos una operación para comenzar.');
    return;
  }

  if (customQtyInput.value.trim() !== '') {
    const customVal = parseInt(customQtyInput.value, 10);
    if (isNaN(customVal) || customVal < 1 || customVal > 100) {
      showSetupError('Escribe una cantidad de ejercicios entre 1 y 100.');
      return;
    }
    state.targetCount = customVal;
  }

  startRound();
});

function showSetupError(msg) {
  setupError.textContent = msg;
  setupError.hidden = false;
}

function getEnabledOperations() {
  return ['add', 'sub', 'mul', 'div'].filter((op) => state.config[op].enabled);
}

// ===== GENERADOR MATEMÁTICO EQUITATIVO =====
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildBalancedOperations(total, enabledOps) {
  const opsPlan = [];
  const baseCount = Math.floor(total / enabledOps.length);
  const remainder = total % enabledOps.length;

  enabledOps.forEach((op) => {
    for (let i = 0; i < baseCount; i++) {
      opsPlan.push(op);
    }
  });

  // Si la división no es exacta, el sobrante se reparte al azar sin repetir operación
  const extraOps = shuffleArray(enabledOps).slice(0, remainder);
  opsPlan.push(...extraOps);

  // Mezclamos el orden para que aparezcan intercaladas
  return shuffleArray(opsPlan);
}

function gcd(a, b) {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

function getNumberByDigits(digits, minForOneDigit = 1) {
  const min = digits === 1 ? minForOneDigit : Math.pow(10, digits - 1);
  const max = Math.pow(10, digits) - 1;
  return randomInt(min, max);
}

function createOperation(op) {
  if (op === 'add') {
    const { terms, digits } = state.config.add;
    const nums = [];
    for (let i = 0; i < terms; i++) {
      nums.push(getNumberByDigits(digits));
    }
    const answer = nums.reduce((acc, n) => acc + n, 0);
    return {
      op: 'add',
      text: nums.join(' + '),
      answer,
      isDecimal: false,
      key: `add:${nums.join('+')}`
    };
  }

  if (op === 'sub') {
    const { allowNegative, digits } = state.config.sub;
    let a = getNumberByDigits(digits);
    let b = getNumberByDigits(digits);

    if (!allowNegative && b > a) {
      [a, b] = [b, a];
    }
    return {
      op: 'sub',
      text: `${a} − ${b}`,
      answer: a - b,
      isDecimal: false,
      key: `sub:${a}-${b}`
    };
  }

  if (op === 'mul') {
    const { useSigns, factors, digits } = state.config.mul;
    const nums = [];
    for (let i = 0; i < factors; i++) {
      let n = getNumberByDigits(digits, 2);
      if (useSigns && Math.random() < 0.5) {
        n = -n;
      }
      nums.push(n);
    }

    if (useSigns && nums.every((n) => n > 0) && Math.random() < 0.8) {
      const idx = randomInt(0, nums.length - 1);
      nums[idx] = -nums[idx];
    }

    const answer = nums.reduce((acc, n) => acc * n, 1);
    const formatted = nums.map((n) => (n < 0 ? `(${n})` : String(n))).join(' × ');
    return {
      op: 'mul',
      text: formatted,
      answer,
      isDecimal: false,
      key: `mul:${formatted}`
    };
  }

  if (op === 'div') {
    const { mode, digits } = state.config.div;

    if (mode === 'exact') {
      const divisor = getNumberByDigits(digits, 2);
      const quotient = getNumberByDigits(digits, 2);
      const dividend = divisor * quotient;
      return {
        op: 'div',
        text: `${dividend} ÷ ${divisor}`,
        answer: quotient,
        isDecimal: false,
        key: `div:${dividend}/${divisor}`
      };
    }

    let divisor = getNumberByDigits(digits, 2);
    while (gcd(divisor, 100) === 1) {
      divisor = getNumberByDigits(digits, 2);
    }

    const g = gcd(divisor, 100);
    const step = 100 / g;
    const maxIntPart = digits === 1 ? 12 : (digits === 2 ? 20 : 30);
    const intPart = randomInt(1, maxIntPart);
    const fracIndex = randomInt(1, g - 1);
    const quotientCents = intPart * 100 + fracIndex * step;

    const dividend = (divisor * quotientCents) / 100;
    const answer = Number((quotientCents / 100).toFixed(2));

    return {
      op: 'div',
      text: `${dividend} ÷ ${divisor}`,
      answer,
      isDecimal: true,
      key: `divdec:${dividend}/${divisor}`
    };
  }
}

function generateQuestionForOp(op, usedKeys) {
  let question;
  let attempts = 0;

  do {
    question = createOperation(op);
    attempts++;
  } while (usedKeys.has(question.key) && attempts < 15);

  usedKeys.add(question.key);
  return {
    ...question,
    status: 'pending',
    userAnswer: null
  };
}

// ===== FLUJO DE PRÁCTICA (PANTALLA 2) =====
function startRound() {
  clearPendingTimer();
  state.mistakesCount = 0;
  state.currentIndex = 0;
  state.exercises = [];

  const enabledOps = getEnabledOperations();
  const opsPlan = buildBalancedOperations(state.targetCount, enabledOps);
  const usedKeys = new Set();

  for (const op of opsPlan) {
    state.exercises.push(generateQuestionForOp(op, usedKeys));
  }

  practiceModeLabel.textContent = state.modeLabel;
  showScreen('practice');
  renderCurrentExercise();
}

function clearPendingTimer() {
  if (state.feedbackTimer) {
    clearTimeout(state.feedbackTimer);
    state.feedbackTimer = null;
  }
  state.isWaiting = false;
}

function getSolvedCount() {
  return state.exercises.filter((ex) => ex.status === 'solved').length;
}

function updateProgressAndNav() {
  const solved = getSolvedCount();
  const total = state.exercises.length;

  progressText.textContent = `Resueltas: ${solved} de ${total}`;
  mistakesText.textContent = `Errores: ${state.mistakesCount}`;
  progressFill.style.width = `${(solved / total) * 100}%`;

  exerciseCounter.textContent = `Ejercicio ${state.currentIndex + 1} de ${total}`;
  btnPrev.disabled = state.currentIndex === 0;
  btnNext.disabled = state.currentIndex === total - 1;

  exerciseDots.innerHTML = '';
  state.exercises.forEach((ex, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot-btn';
    if (idx === state.currentIndex) dot.classList.add('current');
    if (ex.status === 'solved') dot.classList.add('solved');
    dot.textContent = ex.status === 'solved' ? '✓' : String(idx + 1);
    dot.title = `Ir al ejercicio ${idx + 1}`;
    dot.addEventListener('click', () => {
      goToExercise(idx);
    });
    exerciseDots.appendChild(dot);
  });

  const activeDot = exerciseDots.querySelector('.dot-btn.current');
  if (activeDot) {
    activeDot.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }
}

function renderCurrentExercise() {
  const current = state.exercises[state.currentIndex];
  updateProgressAndNav();

  exerciseCard.classList.remove('is-correct', 'is-wrong');
  feedbackBox.textContent = '';
  feedbackBox.className = 'feedback-box';

  questionDisplay.textContent = current.text;
  questionDisplay.classList.toggle('long-question', current.text.length > 14);

  const needsSignBtn =
    (state.config.sub.enabled && state.config.sub.allowNegative) ||
    (state.config.mul.enabled && state.config.mul.useSigns);
  btnToggleSign.hidden = !needsSignBtn;

  if (current.isDecimal) {
    paperTip.textContent = '📝 División con decimal exacto (puedes usar punto o coma)';
  } else {
    paperTip.textContent = '📝 Resuélvelo en tu hoja y escribe el resultado';
  }

  if (current.status === 'solved') {
    exerciseCard.classList.add('is-correct');
    answerForm.hidden = true;
    solvedBanner.hidden = false;
    solvedBanner.textContent = `✅ Ejercicio resuelto · Tu respuesta: ${current.userAnswer}`;
  } else {
    answerForm.hidden = false;
    solvedBanner.hidden = true;
    answerInput.value = '';
    answerInput.disabled = false;
    btnCheck.disabled = false;
    answerInput.focus();
  }
}

function goToExercise(index) {
  if (index < 0 || index >= state.exercises.length) return;
  clearPendingTimer();
  state.currentIndex = index;
  renderCurrentExercise();
}

function findNextPendingIndex(fromIndex) {
  const total = state.exercises.length;
  for (let offset = 1; offset <= total; offset++) {
    const idx = (fromIndex + offset) % total;
    if (state.exercises[idx].status === 'pending') {
      return idx;
    }
  }
  return -1;
}

btnPrev.addEventListener('click', () => {
  goToExercise(state.currentIndex - 1);
});

btnNext.addEventListener('click', () => {
  goToExercise(state.currentIndex + 1);
});

btnToggleSign.addEventListener('click', () => {
  const val = answerInput.value.trim();
  if (val.startsWith('-')) {
    answerInput.value = val.slice(1);
  } else {
    answerInput.value = '-' + val;
  }
  answerInput.focus();
});

const praiseMessages = [
  '✅ ¡Excelente!',
  '✅ ¡Muy bien!',
  '✅ ¡Correcto, sigue así!',
  '✅ ¡Genial!'
];

answerForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (state.isWaiting) return;

  const current = state.exercises[state.currentIndex];
  if (current.status === 'solved') return;

  const normalized = answerInput.value.trim().replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
    feedbackBox.className = 'feedback-box error';
    feedbackBox.textContent = 'Escribe un número válido.';
    answerInput.focus();
    return;
  }

  const userAnswer = parseFloat(normalized);
  const isCorrect = Math.abs(userAnswer - current.answer) < 0.0001;

  state.isWaiting = true;
  answerInput.disabled = true;
  btnCheck.disabled = true;

  if (isCorrect) {
    current.status = 'solved';
    current.userAnswer = current.answer;
    updateProgressAndNav();

    exerciseCard.classList.remove('is-wrong');
    exerciseCard.classList.add('is-correct');
    feedbackBox.className = 'feedback-box success';
    feedbackBox.textContent = praiseMessages[randomInt(0, praiseMessages.length - 1)];
    playSound('correct');

    state.feedbackTimer = setTimeout(() => {
      state.feedbackTimer = null;
      state.isWaiting = false;

      if (getSolvedCount() >= state.exercises.length) {
        finishRound();
      } else {
        const nextPending = findNextPendingIndex(state.currentIndex);
        if (nextPending !== -1) {
          state.currentIndex = nextPending;
        }
        renderCurrentExercise();
      }
    }, 900);
  } else {
    // Mantiene el mismo ejercicio y pide verificar el resultado
    state.mistakesCount++;
    updateProgressAndNav();

    exerciseCard.classList.remove('is-wrong');
    void exerciseCard.offsetWidth; // Reinicia la animación si falla más de una vez
    exerciseCard.classList.add('is-wrong');

    feedbackBox.className = 'feedback-box error';
    feedbackBox.textContent = '❌ Incorrecto. Verifica tu resultado e inténtalo de nuevo.';
    playSound('wrong');

    state.feedbackTimer = setTimeout(() => {
      state.feedbackTimer = null;
      state.isWaiting = false;
      answerInput.disabled = false;
      btnCheck.disabled = false;
      answerInput.focus();
      answerInput.select();
    }, 500);
  }
});

btnBack.addEventListener('click', () => {
  clearPendingTimer();
  showScreen('setup');
});

btnSound.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  btnSound.textContent = state.soundEnabled ? '🔊' : '🔇';
});

// ===== PANTALLA FINAL (PANTALLA 3) =====
function finishRound() {
  clearPendingTimer();
  finishSubtitle.textContent = `Completaste todos los ejercicios (${state.modeLabel}).`;
  statCompleted.textContent = state.exercises.length;
  statMistakes.textContent = state.mistakesCount;

  showScreen('finish');
  playSound('win');
  launchConfetti();
}

btnRepeatRound.addEventListener('click', () => {
  startRound();
});

btnConfig.addEventListener('click', () => {
  showScreen('setup');
});

// ===== CONFETI Y SONIDOS =====
function launchConfetti() {
  confettiContainer.innerHTML = '';
  const colors = ['#4f7cff', '#22b573', '#ffb703', '#f05a5a', '#9b5de5'];

  for (let i = 0; i < 45; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.animationDuration = `${1.6 + Math.random() * 1.4}s`;
    piece.style.animationDelay = `${Math.random() * 0.4}s`;
    confettiContainer.appendChild(piece);
  }
}

function playSound(type) {
  if (!state.soundEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const now = ctx.currentTime;

    const playTone = (freq, start, duration, wave = 'sine') => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    };

    if (type === 'correct') {
      playTone(523.25, now, 0.14);
      playTone(659.25, now + 0.1, 0.22);
    } else if (type === 'wrong') {
      playTone(260, now, 0.18, 'triangle');
      playTone(210, now + 0.14, 0.24, 'triangle');
    } else if (type === 'win') {
      playTone(523.25, now, 0.14);
      playTone(659.25, now + 0.12, 0.14);
      playTone(783.99, now + 0.24, 0.16);
      playTone(1046.5, now + 0.38, 0.35);
    }
  } catch (err) {
    // Si el navegador bloquea el audio, la app continúa sin errores
  }
}

// ===== ARRANQUE INICIAL =====
applyPreset('cristian');