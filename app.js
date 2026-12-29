/**
 * TLT12 — Tài liệu học tập
 * Single-page vanilla JS app (zero build step, works offline & on GitHub Pages).
 */
(function () {
  'use strict';

  var SUBJECTS = window.TLT12_SUBJECTS || [];
  var EXERCISES = window.TLT12_EXERCISES || {};
  var FORMULAS = window.TLT12_FORMULAS || {};

  var STORAGE_KEY_THEME = 'tlt12-theme';
  var STORAGE_KEY_STARS = 'tlt12-formula-stars';
  var STORAGE_KEY_SCORES = 'tlt12-best-scores';

  /* ------------------------------------------------------------------------
     Demo preview data (chỉ bật khi bấm "Xem thử giao diện", không tính vào
     số câu / số công thức thật của từng môn)
     ------------------------------------------------------------------------ */
  var DEMO_EXERCISES = [
    {
      id: '__demo-mcq',
      type: 'mcq',
      topic: 'Mẫu — Phần I',
      question: 'Đây là câu hỏi mẫu dạng 4 lựa chọn. Đạo hàm của hàm số $y = x^3 - 3x$ là:',
      options: [
        '$y\' = 3x^2 - 3$',
        '$y\' = x^2 - 3$',
        '$y\' = 3x^2 + 3$',
        '$y\' = 3x - 3$',
      ],
      answer: 0,
      explanation: 'Áp dụng công thức $(x^n)\' = n x^{n-1}$ và $(kx)\' = k$, ta được $y\' = 3x^2 - 3$.',
    },
    {
      id: '__demo-tf',
      type: 'tf',
      topic: 'Mẫu — Phần II',
      question: 'Đây là câu hỏi mẫu dạng Đúng / Sai (chấm chuẩn THPTQG: đúng 1 ý = 0.1đ, 2 ý = 0.25đ, 3 ý = 0.5đ, 4 ý = 1.0đ). Xét các phát biểu sau:',
      statements: [
        { text: 'Nước nguyên chất ở áp suất 1 atm sôi ở $100^\\circ\\text{C}$.', answer: true },
        { text: 'Tốc độ ánh sáng trong chân không nhỏ hơn tốc độ âm thanh trong không khí.', answer: false },
        { text: 'Tổng ba góc trong một tam giác phẳng bằng $180^\\circ$.', answer: true },
        { text: 'Số nguyên tố chẵn lớn nhất là 4.', answer: false },
      ],
      explanation: 'Ý a và c đúng. Ánh sáng truyền nhanh hơn âm thanh rất nhiều (b sai). Số nguyên tố chẵn duy nhất là 2 (d sai).',
    },
    {
      id: '__demo-short',
      type: 'short',
      topic: 'Mẫu — Phần III',
      question: 'Đây là câu hỏi mẫu dạng trả lời ngắn. Giá trị của biểu thức $\\frac{1}{2} + \\frac{3}{4}$ bằng bao nhiêu? (Nhập số thập phân)',
      answer: '1.25',
      explanation: 'Ta có $\\frac{1}{2} + \\frac{3}{4} = 0{,}5 + 0{,}75 = 1{,}25$ (hệ thống chấp nhận cả dấu chấm 1.25 hoặc dấu phẩy 1,25).',
    },
  ];

  var DEMO_FORMULAS = [
    {
      id: '__demo-ct-1',
      topic: 'Mẫu công thức',
      title: 'Đạo hàm hàm lũy thừa',
      formula: '$$(x^n)\' = n \\cdot x^{n-1}$$',
      note: 'Áp dụng với $n \\in \\mathbb{R}$, $x > 0$ (hoặc $n \\in \\mathbb{N}^*$ với mọi $x \\in \\mathbb{R}$).',
      example: 'Ví dụ: $(x^4)\' = 4x^3$.',
    },
    {
      id: '__demo-ct-2',
      topic: 'Mẫu ghi nhớ',
      title: 'Định luật Ohm cho toàn mạch',
      formula: '$$I = \\frac{\\mathcal{E}}{R_N + r}$$',
      note: '$\\mathcal{E}$ là suất điện động (V), $R_N$ là điện trở mạch ngoài ($\\Omega$), $r$ là điện trở trong ($\\Omega$).',
      example: 'Ví dụ: $\\mathcal{E} = 12\\,\\text{V}$, $R_N = 5\\,\\Omega$, $r = 1\\,\\Omega \\Rightarrow I = 2\\,\\text{A}$.',
    },
  ];

  /* ------------------------------------------------------------------------
     Icons (clean 2px Lucide-style SVGs, no emoji icons)
     ------------------------------------------------------------------------ */
  var ICONS = {
    arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    formula: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 4H6l6 8-6 8h12"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3Z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    starFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    rotate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="M4 4l5 5"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    math: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01"/></svg>',
    physics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="1.5"/><path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z"/><path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z"/></svg>',
    history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M12 2 20 7H4Z"/></svg>',
    biology: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    law: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>',
    geo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
    tech: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/></svg>',
  };

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */
  var state = {
    view: 'home', // home | baitap | congthuc | quiz | formula
    subjectId: null,
    demoMode: false,

    // Quiz state
    quizTypeFilter: 'all', // all | mcq | tf | short
    quizTopicFilter: 'all',
    quizMode: 'practice', // practice | exam
    shuffleMode: 'off', // off | in-set | cross-set
    questions: [],
    currentIndex: 0,
    answers: {}, // qId -> number | {0:bool,1:bool,...} | string
    checked: {}, // qId -> true (in practice mode)
    submitted: false,
    reviewOnlyWrong: false,

    // Formula state
    formulaSearch: '',
    formulaTopic: 'all',
    formulaStarredOnly: false,
  };

  var appEl = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function normalizeNumberString(value) {
    return String(value == null ? '' : value)
      .trim()
      .replace(/\s+/g, '')
      .replace(',', '.')
      .toLowerCase();
  }

  function getSubject(id) {
    return SUBJECTS.find(function (s) { return s.id === id; }) || null;
  }

  function supportsMode(subject, mode) {
    if (!subject) return false;
    return mode === 'baitap' ? true : !subject.onlyQuiz;
  }

  function readStorage(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2200);
  }

  function renderMath(container) {
    if (typeof window.renderMathInElement === 'function' && container) {
      try {
        window.renderMathInElement(container, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\(', right: '\\)', display: false },
            { left: '\\[', right: '\\]', display: true },
          ],
          throwOnError: false,
        });
      } catch (e) {}
    }
  }

  function getMcqAnswerIndex(ans) {
    if (typeof ans === 'number') return ans;
    if (typeof ans === 'string') {
      var map = { A: 0, B: 1, C: 2, D: 3 };
      var up = ans.trim().toUpperCase();
      if (up in map) return map[up];
      var parsed = parseInt(up, 10);
      if (!isNaN(parsed)) return parsed;
    }
    return -1;
  }

  function getQuestionTypeLabel(type) {
    if (type === 'mcq') return '4 lựa chọn';
    if (type === 'tf') return 'Đúng / Sai';
    if (type === 'short') return 'Trả lời ngắn';
    return 'Khác';
  }

  function renderDataTable(table) {
    if (!table || !Array.isArray(table.headers) || !Array.isArray(table.rows) || table.rows.length === 0) {
      return '';
    }
    var thead = '<thead><tr>' + table.headers.map(function (h) {
      return '<th scope="col">' + escapeHtml(h) + '</th>';
    }).join('') + '</tr></thead>';
    var tbody = '<tbody>' + table.rows.map(function (row) {
      return '<tr>' + (Array.isArray(row) ? row : []).map(function (cell, idx) {
        return idx === 0
          ? '<th scope="row">' + escapeHtml(cell) + '</th>'
          : '<td>' + escapeHtml(cell) + '</td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody>';
    return (
      '<figure class="q-table-wrap">' +
      (table.title ? '<figcaption class="q-table-title">' + escapeHtml(table.title) + '</figcaption>' : '') +
      (table.unit ? '<div class="q-table-unit">' + escapeHtml(table.unit) + '</div>' : '') +
      '  <div class="q-table-scroll"><table class="q-table">' + thead + tbody + '</table></div>' +
      (table.source ? '<div class="q-table-source">' + escapeHtml(table.source) + '</div>' : '') +
      '</figure>'
    );
  }

  function isQuestionAnswered(q) {
    var ans = state.answers[q.id];
    if (q.type === 'mcq') return typeof ans === 'number' && ans >= 0;
    if (q.type === 'tf') {
      var total = (q.statements || []).length;
      if (!ans || typeof ans !== 'object' || total === 0) return false;
      for (var i = 0; i < total; i++) {
        if (typeof ans[i] !== 'boolean') return false;
      }
      return true;
    }
    if (q.type === 'short') return String(ans || '').trim().length > 0;
    return false;
  }

  function scoreQuestion(q) {
    var ans = state.answers[q.id];
    if (q.type === 'mcq') {
      var correct = getMcqAnswerIndex(q.answer);
      var ok = typeof ans === 'number' && ans === correct;
      return { score: ok ? 1 : 0, max: 1, isCorrect: ok };
    }
    if (q.type === 'tf') {
      var stmts = q.statements || [];
      var rightCount = 0;
      for (var i = 0; i < stmts.length; i++) {
        if (ans && ans[i] === stmts[i].answer) rightCount++;
      }
      // Standard THPTQG 2025 scoring for 4-statement True/False
      var ptsMap = { 0: 0, 1: 0.1, 2: 0.25, 3: 0.5, 4: 1 };
      var pts = stmts.length === 4 ? (ptsMap[rightCount] || 0) : (stmts.length ? rightCount / stmts.length : 0);
      return {
        score: pts,
        max: 1,
        isCorrect: stmts.length > 0 && rightCount === stmts.length,
        rightCount: rightCount,
        totalStatements: stmts.length,
      };
    }
    if (q.type === 'short') {
      var userStr = normalizeNumberString(ans);
      var accepted = Array.isArray(q.answer) ? q.answer : [q.answer];
      var matched = userStr.length > 0 && accepted.some(function (a) {
        var target = normalizeNumberString(a);
        if (userStr === target) return true;
        var uNum = Number(userStr);
        var tNum = Number(target);
        return !isNaN(uNum) && !isNaN(tNum) && Math.abs(uNum - tNum) < 1e-6;
      });
      return { score: matched ? 1 : 0, max: 1, isCorrect: matched };
    }
    return { score: 0, max: 0, isCorrect: false };
  }

  function getRealExercises(subjectId) {
    var list = EXERCISES[subjectId];
    return Array.isArray(list) ? list : [];
  }

  function getRealFormulas(subjectId) {
    var list = FORMULAS[subjectId];
    return Array.isArray(list) ? list : [];
  }

  function getActiveExercisesPool() {
    if (state.demoMode) return DEMO_EXERCISES;
    return getRealExercises(state.subjectId);
  }

  function getActiveFormulasPool() {
    if (state.demoMode) return DEMO_FORMULAS;
    return getRealFormulas(state.subjectId);
  }

  function shuffleArray(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    if (arr.length > 1) {
      var unchanged = arr.every(function (item, idx) { return item === list[idx]; });
      if (unchanged) {
        var first = arr[0];
        arr[0] = arr[1];
        arr[1] = first;
      }
    }
    return arr;
  }

  var QUESTION_TYPE_ORDER = ['mcq', 'tf', 'short'];

  function getTypeRank(type) {
    var idx = QUESTION_TYPE_ORDER.indexOf(type);
    return idx === -1 ? QUESTION_TYPE_ORDER.length : idx;
  }

  function sortQuestionsByType(list) {
    // Always maintain strict order: 4 lựa chọn => Đúng / Sai => Trả lời ngắn
    var buckets = {};
    var extraOrder = [];
    list.forEach(function (q) {
      var t = q.type || 'other';
      if (!buckets[t]) {
        buckets[t] = [];
        if (QUESTION_TYPE_ORDER.indexOf(t) === -1) extraOrder.push(t);
      }
      buckets[t].push(q);
    });
    var result = [];
    QUESTION_TYPE_ORDER.concat(extraOrder).forEach(function (t) {
      if (buckets[t]) result = result.concat(buckets[t]);
    });
    return result;
  }

  function shuffleByTypeOrder(list) {
    // Shuffle inside each type group while preserving order: mcq => tf => short
    var buckets = {};
    var extraOrder = [];
    list.forEach(function (q) {
      var t = q.type || 'other';
      if (!buckets[t]) {
        buckets[t] = [];
        if (QUESTION_TYPE_ORDER.indexOf(t) === -1) extraOrder.push(t);
      }
      buckets[t].push(q);
    });
    var result = [];
    QUESTION_TYPE_ORDER.concat(extraOrder).forEach(function (t) {
      if (!buckets[t]) return;
      result = result.concat(buckets[t].length > 1 ? shuffleArray(buckets[t]) : buckets[t]);
    });
    return result;
  }

  function getTypeFilteredPool() {
    var pool = getActiveExercisesPool();
    return pool.filter(function (q) {
      if (state.quizTypeFilter !== 'all' && q.type !== state.quizTypeFilter) return false;
      return true;
    });
  }

  function getFilteredQuizPool() {
    return sortQuestionsByType(getTypeFilteredPool().filter(function (q) {
      if (state.quizTopicFilter !== 'all' && (q.topic || 'Chung') !== state.quizTopicFilter) return false;
      return true;
    }));
  }

  function getAvailableTopics(pool) {
    var seen = {};
    var list = [];
    pool.forEach(function (q) {
      var t = q.topic || 'Chung';
      if (!seen[t]) {
        seen[t] = true;
        list.push(t);
      }
    });
    return list;
  }

  function resolveSingleSetTopic(typePool) {
    if (state.quizTopicFilter !== 'all') return state.quizTopicFilter;
    var available = getAvailableTopics(typePool);
    return available.length > 0 ? available[0] : null;
  }

  function getTopicSetPool(topic) {
    return sortQuestionsByType(getTypeFilteredPool().filter(function (q) {
      return (q.topic || 'Chung') === topic;
    }));
  }

  function getOtherTopicGroupsByType(baseTopic, qType) {
    var groups = {};
    var order = [];
    getActiveExercisesPool().forEach(function (q) {
      if (q.type !== qType) return;
      var t = q.topic || 'Chung';
      if (t === baseTopic) return;
      if (!groups[t]) {
        groups[t] = [];
        order.push(t);
      }
      groups[t].push(q);
    });
    return { groups: groups, topics: order };
  }

  function getTopicGroupsByType(baseTopic) {
    var baseGroups = { mcq: [], tf: [], short: [] };
    var otherCounts = { mcq: 0, tf: 0, short: 0 };
    getActiveExercisesPool().forEach(function (q) {
      if (!baseGroups[q.type]) return;
      var t = q.topic || 'Chung';
      if (t === baseTopic) baseGroups[q.type].push(q);
      else otherCounts[q.type]++;
    });
    return { baseGroups: baseGroups, otherCounts: otherCounts };
  }

  function allocateRatioTargets(totalN, maxAvailable) {
    // Template ratio: 30 questions => 20 mcq, 5 tf, 5 short (4 : 1 : 1)
    var weights = { mcq: 20, tf: 5, short: 5 };
    var targets = { mcq: 0, tf: 0, short: 0 };
    var remaining = totalN;
    var active = QUESTION_TYPE_ORDER.filter(function (t) { return (maxAvailable[t] || 0) > 0; });

    while (remaining > 0 && active.length > 0) {
      var weightSum = active.reduce(function (s, t) { return s + weights[t]; }, 0);
      var rawShares = active.map(function (t) {
        var exact = (remaining * weights[t]) / weightSum;
        var floored = Math.floor(exact);
        return { type: t, floored: floored, rem: exact - floored, cap: (maxAvailable[t] || 0) - targets[t] };
      });

      var cappedAny = false;
      rawShares.forEach(function (item) {
        if (item.floored >= item.cap) {
          targets[item.type] += item.cap;
          remaining -= item.cap;
          cappedAny = true;
        }
      });
      if (cappedAny) {
        active = active.filter(function (t) { return (maxAvailable[t] || 0) > targets[t]; });
        continue;
      }

      var distributed = 0;
      rawShares.forEach(function (item) {
        targets[item.type] += item.floored;
        distributed += item.floored;
      });
      var leftover = remaining - distributed;
      rawShares.sort(function (a, b) {
        if (Math.abs(b.rem - a.rem) > 1e-9) return b.rem - a.rem;
        return getTypeRank(a.type) - getTypeRank(b.type);
      });
      for (var i = 0; i < leftover; i++) {
        targets[rawShares[i].type]++;
      }
      remaining = 0;
    }
    return targets;
  }

  function computeCrossSetPlan(baseTopic, baseList) {
    var plan = {
      mcq: { target: 0, keepBase: 0, fromOther: 0 },
      tf: { target: 0, keepBase: 0, fromOther: 0 },
      short: { target: 0, keepBase: 0, fromOther: 0 },
    };
    var totalN = baseList.length;
    if (totalN <= 1) {
      baseList.forEach(function (q) {
        if (plan[q.type]) {
          plan[q.type].target++;
          plan[q.type].keepBase++;
        }
      });
      return { plan: plan, totalReplaced: 0, totalN: totalN, baseGroups: getTopicGroupsByType(baseTopic).baseGroups };
    }

    var grouped = getTopicGroupsByType(baseTopic);
    var baseGroups = grouped.baseGroups;
    var otherCounts = grouped.otherCounts;
    var maxTotalOther = Math.floor(totalN / 2);

    // If user filtered to a single question type, only replace within that type (up to 1/2)
    if (state.quizTypeFilter !== 'all' && plan[state.quizTypeFilter]) {
      var qType = state.quizTypeFilter;
      var swap = Math.min(maxTotalOther, otherCounts[qType] || 0);
      plan[qType].target = totalN;
      plan[qType].fromOther = swap;
      plan[qType].keepBase = totalN - swap;
      return { plan: plan, totalReplaced: swap, totalN: totalN, baseGroups: baseGroups };
    }

    var maxAvailable = {};
    QUESTION_TYPE_ORDER.forEach(function (t) {
      maxAvailable[t] = baseGroups[t].length + otherCounts[t];
    });

    var targets = allocateRatioTargets(totalN, maxAvailable);
    var keepBase = { mcq: 0, tf: 0, short: 0 };
    var fromOther = { mcq: 0, tf: 0, short: 0 };

    QUESTION_TYPE_ORDER.forEach(function (t) {
      keepBase[t] = Math.min(targets[t], baseGroups[t].length);
      fromOther[t] = targets[t] - keepBase[t];
    });

    // Strictly respect total replacements <= 1/2 of the exam
    var sumOther = QUESTION_TYPE_ORDER.reduce(function (s, t) { return s + fromOther[t]; }, 0);
    if (sumOther > maxTotalOther) {
      var excess = sumOther - maxTotalOther;
      // Reduce forced other-exam pulls from shortest/last types first, shifting slots to base questions
      for (var r = QUESTION_TYPE_ORDER.length - 1; r >= 0 && excess > 0; r--) {
        var rt = QUESTION_TYPE_ORDER[r];
        if (fromOther[rt] <= 0) continue;
        var spareBaseSlots = QUESTION_TYPE_ORDER.reduce(function (s, bt) {
          return s + (baseGroups[bt].length - keepBase[bt]);
        }, 0);
        var reduceBy = Math.min(fromOther[rt], excess, spareBaseSlots);
        fromOther[rt] -= reduceBy;
        excess -= reduceBy;
        var toAdd = reduceBy;
        for (var b = 0; b < QUESTION_TYPE_ORDER.length && toAdd > 0; b++) {
          var bt = QUESTION_TYPE_ORDER[b];
          var room = baseGroups[bt].length - keepBase[bt];
          if (room <= 0) continue;
          var addNow = Math.min(room, toAdd);
          keepBase[bt] += addNow;
          toAdd -= addNow;
        }
      }
      sumOther = QUESTION_TYPE_ORDER.reduce(function (s, t) { return s + fromOther[t]; }, 0);
    }

    // Use remaining budget (up to 1/2 of each type) to swap in matching-type questions from other exams
    var budget = Math.max(0, maxTotalOther - sumOther);
    QUESTION_TYPE_ORDER.forEach(function (t) {
      if (budget <= 0) return;
      var targetTotal = keepBase[t] + fromOther[t];
      var desiredOther = Math.min(Math.floor(targetTotal / 2), otherCounts[t]);
      var canIncrease = Math.min(Math.max(0, desiredOther - fromOther[t]), keepBase[t], budget);
      if (canIncrease > 0) {
        fromOther[t] += canIncrease;
        keepBase[t] -= canIncrease;
        budget -= canIncrease;
      }
    });

    var totalReplaced = 0;
    QUESTION_TYPE_ORDER.forEach(function (t) {
      plan[t] = { target: keepBase[t] + fromOther[t], keepBase: keepBase[t], fromOther: fromOther[t] };
      totalReplaced += fromOther[t];
    });
    return { plan: plan, totalReplaced: totalReplaced, totalN: totalN, baseGroups: baseGroups };
  }

  function pickReplacementsForType(baseTopic, qType, needCount) {
    if (needCount <= 0) return [];
    var info = getOtherTopicGroupsByType(baseTopic, qType);
    if (info.topics.length === 0) return [];
    var shuffledTopics = info.topics.length > 1 ? shuffleArray(info.topics) : info.topics.slice();
    var shuffledBuckets = {};
    shuffledTopics.forEach(function (t) {
      shuffledBuckets[t] = info.groups[t].length > 1 ? shuffleArray(info.groups[t]) : info.groups[t].slice();
    });

    var picked = [];
    var round = 0;
    var added = true;
    // Round-robin pick so replacements are spread evenly across other exams
    while (picked.length < needCount && added) {
      added = false;
      for (var i = 0; i < shuffledTopics.length && picked.length < needCount; i++) {
        var bucket = shuffledBuckets[shuffledTopics[i]];
        if (round < bucket.length) {
          picked.push(bucket[round]);
          added = true;
        }
      }
      round++;
    }
    return picked;
  }

  function getCrossSetExtraCount(baseTopic, baseList) {
    if (!Array.isArray(baseList) || baseList.length <= 1) return 0;
    return computeCrossSetPlan(baseTopic, baseList).totalReplaced;
  }

  function buildCrossSetPool(baseTopic, baseList) {
    var computed = computeCrossSetPlan(baseTopic, baseList);
    var combined = [];
    var keptCount = 0;
    var replacedByType = { mcq: 0, tf: 0, short: 0 };
    var countByType = { mcq: 0, tf: 0, short: 0 };
    var totalReplaced = 0;

    QUESTION_TYPE_ORDER.forEach(function (qType) {
      var spec = computed.plan[qType];
      if (!spec || spec.target <= 0) return;
      var group = computed.baseGroups[qType] || [];
      var kept = spec.keepBase > 0
        ? shuffleArray(group).slice(0, spec.keepBase)
        : [];
      var replacements = pickReplacementsForType(baseTopic, qType, spec.fromOther);
      var typeCombined = kept.concat(replacements);
      if (typeCombined.length > 1) typeCombined = shuffleArray(typeCombined);

      combined = combined.concat(typeCombined);
      keptCount += kept.length;
      replacedByType[qType] = replacements.length;
      countByType[qType] = typeCombined.length;
      totalReplaced += replacements.length;
    });

    return {
      list: combined,
      keptCount: keptCount,
      replacedCount: totalReplaced,
      replacedByType: replacedByType,
      countByType: countByType,
    };
  }

  function getActiveShufflePool(mode) {
    if (mode === 'off') return getFilteredQuizPool();
    var typePool = getTypeFilteredPool();
    var targetTopic = resolveSingleSetTopic(typePool);
    if (!targetTopic) return getFilteredQuizPool();
    var baseList = getTopicSetPool(targetTopic);
    if (mode === 'in-set') return shuffleByTypeOrder(baseList);
    return buildCrossSetPool(targetTopic, baseList).list;
  }

  function rebuildQuizQuestions() {
    var basePool = getActiveShufflePool(state.shuffleMode);
    // Keep strict order: 4 lựa chọn => Đúng / Sai => Trả lời ngắn; never alter A/B/C/D options
    state.questions = basePool;
    state.currentIndex = 0;
    state.answers = {};
    state.checked = {};
    state.submitted = false;
    state.reviewOnlyWrong = false;
  }

  function formatTypeCountSummary(counts) {
    var parts = [];
    if (counts.mcq > 0) parts.push(counts.mcq + ' trắc nghiệm');
    if (counts.tf > 0) parts.push(counts.tf + ' Đúng/Sai');
    if (counts.short > 0) parts.push(counts.short + ' trả lời ngắn');
    return parts.join(', ');
  }

  function setShuffleMode(mode) {
    if (mode !== 'off' && mode !== 'in-set' && mode !== 'cross-set') return;
    if (mode === 'off') {
      state.shuffleMode = 'off';
      state.questions = getFilteredQuizPool();
      state.currentIndex = 0;
      showToast('Đã tắt trộn câu hỏi — sắp xếp theo thứ tự 4 lựa chọn → Đúng/Sai → Trả lời ngắn.');
      render();
      return;
    }

    var typePool = getTypeFilteredPool();
    var targetTopic = resolveSingleSetTopic(typePool);
    if (!targetTopic) return;

    var baseList = getTopicSetPool(targetTopic);
    if (baseList.length <= 1) return;

    // Lock the selected single exam so the user clearly sees which set is being shuffled
    if (state.quizTopicFilter === 'all') {
      state.quizTopicFilter = targetTopic;
    }

    state.shuffleMode = mode;
    state.currentIndex = 0;
    if (mode === 'in-set') {
      var shuffledInSet = shuffleByTypeOrder(baseList);
      var inCounts = { mcq: 0, tf: 0, short: 0 };
      shuffledInSet.forEach(function (q) {
        if (inCounts[q.type] != null) inCounts[q.type]++;
      });
      state.questions = shuffledInSet;
      var inSummary = formatTypeCountSummary(inCounts);
      showToast('Phần 1: Đã trộn ' + shuffledInSet.length + ' câu trong "' + targetTopic + '"' + (inSummary ? ' (' + inSummary + ')' : '') + '.');
    } else {
      var swapResult = buildCrossSetPool(targetTopic, baseList);
      state.questions = swapResult.list;
      if (swapResult.replacedCount > 0) {
        var finalSummary = formatTypeCountSummary(swapResult.countByType);
        showToast('Phần 2: "' + targetTopic + '" — đã đổi ' + swapResult.replacedCount + '/' + swapResult.list.length + ' câu' + (finalSummary ? ' (' + finalSummary + ')' : '') + '.');
      } else {
        showToast('Phần 2: Không có đề khác cùng dạng câu hỏi — đã trộn ' + baseList.length + ' câu trong "' + targetTopic + '".');
      }
    }
    render();
  }

  /* ------------------------------------------------------------------------
     Routing
     ------------------------------------------------------------------------ */
  function navigate(hash) {
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      handleHashChange();
    }
  }

  function handleHashChange() {
    var raw = (window.location.hash || '#/').replace(/^#\/?/, '');
    var parts = raw.split('/').filter(Boolean);
    state.demoMode = false;

    if (parts.length === 0) {
      state.view = 'home';
      state.subjectId = null;
    } else if (parts[0] === 'bai-tap') {
      if (parts[1] && getSubject(parts[1])) {
        state.view = 'quiz';
        state.subjectId = parts[1];
        state.quizTypeFilter = 'all';
        state.quizTopicFilter = 'all';
        state.shuffleMode = 'off';
        rebuildQuizQuestions();
      } else {
        state.view = 'baitap';
        state.subjectId = null;
      }
    } else if (parts[0] === 'cong-thuc') {
      if (parts[1] && supportsMode(getSubject(parts[1]), 'congthuc')) {
        state.view = 'formula';
        state.subjectId = parts[1];
        state.formulaSearch = '';
        state.formulaTopic = 'all';
        state.formulaStarredOnly = false;
      } else {
        state.view = 'congthuc';
        state.subjectId = null;
      }
    } else {
      state.view = 'home';
      state.subjectId = null;
    }

    updateHeaderNav();
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function updateHeaderNav() {
    var isQuiz = state.view === 'baitap' || state.view === 'quiz';
    var isFormula = state.view === 'congthuc' || state.view === 'formula';
    document.querySelectorAll('.header-nav .nav-pill').forEach(function (btn) {
      var target = btn.getAttribute('data-nav');
      var active = (target === 'baitap' && isQuiz) || (target === 'congthuc' && isFormula);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });
  }

  /* ------------------------------------------------------------------------
     Shared UI Builders
     ------------------------------------------------------------------------ */
  function renderMobileModeSwitch(active) {
    return (
      '<div class="mode-switch-mobile" role="tablist" aria-label="Chuyển chế độ">' +
      '<button type="button" class="nav-pill ' + (active === 'baitap' ? 'is-active' : '') + '" data-nav="baitap">Bài tập</button>' +
      '<button type="button" class="nav-pill ' + (active === 'congthuc' ? 'is-active' : '') + '" data-nav="congthuc">Công thức</button>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
     View 1: Home (2 primary buttons)
     ------------------------------------------------------------------------ */
  function renderHome() {
    var totalQ = SUBJECTS.reduce(function (sum, s) { return sum + getRealExercises(s.id).length; }, 0);
    var totalF = SUBJECTS.filter(function (s) { return supportsMode(s, 'congthuc'); }).reduce(function (sum, s) { return sum + getRealFormulas(s.id).length; }, 0);
    var subjectChips = SUBJECTS.map(function (s) {
      return '<span class="tag-chip">' + escapeHtml(s.name) + '</span>';
    }).join('');

    appEl.innerHTML =
      '<section class="view-enter">' +
      '  <div class="hero">' +
      '    <div class="hero-badge">' + ICONS.sparkles + '<span>Tài liệu ôn tập lớp 12</span></div>' +
      '    <h1>Tài liệu học tập <span class="hero-accent">TLT12</span></h1>' +
      '    <p>Chọn chế độ học nhanh trên máy tính và điện thoại. Gồm ' + SUBJECTS.length + ' môn học trọng tâm theo định dạng đề thi mới.</p>' +
      '  </div>' +
      '  <div class="home-actions">' +
      '    <button type="button" class="portal-card portal-card--quiz" data-go="#/bai-tap">' +
      '      <span class="portal-icon">' + ICONS.quiz + '</span>' +
      '      <h2>Bài tập</h2>' +
      '      <p>Luyện tập và tự chấm điểm theo 3 dạng câu hỏi chuẩn THPTQG, lưu điểm ngay trên thiết bị.</p>' +
      '      <div class="portal-tags">' +
      '        <span class="tag-chip">4 lựa chọn</span>' +
      '        <span class="tag-chip">Đúng / Sai</span>' +
      '        <span class="tag-chip">Trả lời ngắn</span>' +
      '      </div>' +
      '      <span class="portal-cta">Vào chọn môn' + (totalQ > 0 ? ' (' + totalQ + ' câu)' : '') + ' ' + ICONS.arrowRight + '</span>' +
      '    </button>' +
      '    <button type="button" class="portal-card portal-card--formula" data-go="#/cong-thuc">' +
      '      <span class="portal-icon">' + ICONS.formula + '</span>' +
      '      <h2>Công thức các môn</h2>' +
      '      <p>Sổ tay công thức, kiến thức trọng tâm, tìm kiếm tức thì và đánh dấu mục cần xem lại.</p>' +
      '      <div class="portal-tags">' +
      '        <span class="tag-chip">Tra cứu nhanh</span>' +
      '        <span class="tag-chip">Lưu yêu thích</span>' +
      '        <span class="tag-chip">Hỗ trợ LaTeX</span>' +
      '      </div>' +
      '      <span class="portal-cta">Mở sổ tay' + (totalF > 0 ? ' (' + totalF + ' mục)' : '') + ' ' + ICONS.arrowRight + '</span>' +
      '    </button>' +
      '  </div>' +
      '  <div class="home-strip">' +
      '    <span class="home-strip-label">' + SUBJECTS.length + ' môn hỗ trợ:</span>' +
      subjectChips +
      '  </div>' +
      '</section>';
  }

  /* ------------------------------------------------------------------------
     View 2: Subject Selector (for both Bài tập and Công thức)
     ------------------------------------------------------------------------ */
  function renderSubjects(mode) {
    var isQuiz = mode === 'baitap';
    var bestScores = readStorage(STORAGE_KEY_SCORES, {});
    var cards = SUBJECTS.filter(function (s) { return supportsMode(s, mode); }).map(function (s) {
      var count = isQuiz ? getRealExercises(s.id).length : getRealFormulas(s.id).length;
      var metaText = isQuiz
        ? (count > 0 ? count + ' câu hỏi' : 'Sẵn sàng thêm bài')
        : (count > 0 ? count + ' công thức' : 'Sẵn sàng thêm mục');
      var scoreHtml = (isQuiz && bestScores[s.id] != null)
        ? '<span class="subject-score">Cao nhất: ' + escapeHtml(bestScores[s.id]) + '%</span>'
        : '';
      var href = isQuiz ? '#/bai-tap/' + s.id : '#/cong-thuc/' + s.id;
      return (
        '<button type="button" class="subject-card ' + s.colorClass + '" data-go="' + href + '">' +
        '  <span class="subject-icon">' + (ICONS[s.icon] || ICONS.quiz) + '</span>' +
        '  <h2>' + escapeHtml(s.name) + '</h2>' +
        '  <p class="subject-full">' + escapeHtml(s.fullName) + '</p>' +
        '  <div class="subject-meta"><span>' + escapeHtml(metaText) + '</span>' + scoreHtml + '</div>' +
        '</button>'
      );
    }).join('');

    appEl.innerHTML =
      '<section class="view-enter">' +
      '  <div class="view-top">' +
      '    <button type="button" class="back-btn" data-go="#/">' + ICONS.arrowLeft + '<span>Trang chủ</span></button>' +
      renderMobileModeSwitch(mode) +
      '  </div>' +
      '  <div class="page-heading">' +
      '    <span class="page-eyebrow ' + (isQuiz ? '' : 'page-eyebrow--formula') + '">' +
      (isQuiz ? 'Luyện tập 3 dạng' : 'Sổ tay tra cứu') +
      '    </span>' +
      '    <h1>' + (isQuiz ? 'Chọn môn làm bài tập' : 'Chọn môn xem công thức') + '</h1>' +
      '    <p>' + (isQuiz ? 'Hỗ trợ câu hỏi 4 lựa chọn, Đúng/Sai và Trả lời ngắn.' : 'Chọn môn học để xem công thức và kiến thức trọng tâm.') + '</p>' +
      '  </div>' +
      '  <div class="subject-grid">' + cards + '</div>' +
      '</section>';
  }

  /* ------------------------------------------------------------------------
     View 3: Quiz View (3 formats: MCQ, True/False, Short Answer)
     ------------------------------------------------------------------------ */
  function getExerciseTemplateCode(subjectId) {
    return (
      'window.TLT12_EXERCISES.' + subjectId + ' = [\n' +
      '  // Dạng 1: 4 lựa chọn\n' +
      '  {\n' +
      "    id: '" + subjectId + "-1',\n" +
      "    type: 'mcq',\n" +
      "    topic: 'Chương 1',\n" +
      "    question: 'Nội dung câu hỏi...',\n" +
      "    options: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'],\n" +
      '    answer: 0, // 0=A, 1=B, 2=C, 3=D\n' +
      "    explanation: 'Lời giải ngắn gọn...'\n" +
      '  },\n' +
      '  // Dạng 2: Đúng / Sai (4 ý)\n' +
      '  {\n' +
      "    id: '" + subjectId + "-2',\n" +
      "    type: 'tf',\n" +
      "    topic: 'Chương 1',\n" +
      "    question: 'Xét tính đúng sai của các phát biểu sau:',\n" +
      '    statements: [\n' +
      "      { text: 'Phát biểu a', answer: true },\n" +
      "      { text: 'Phát biểu b', answer: false },\n" +
      "      { text: 'Phát biểu c', answer: true },\n" +
      "      { text: 'Phát biểu d', answer: false }\n" +
      '    ],\n' +
      "    explanation: 'Giải thích từng ý...'\n" +
      '  },\n' +
      '  // Dạng 3: Trả lời ngắn\n' +
      '  {\n' +
      "    id: '" + subjectId + "-3',\n" +
      "    type: 'short',\n" +
      "    topic: 'Chương 1',\n" +
      "    question: 'Nhập kết quả tính được:',\n" +
      "    answer: '1.25',\n" +
      "    explanation: 'Cách giải...'\n" +
      '  }\n' +
      '];'
    );
  }

  function renderQuizEmpty(subject) {
    var template = getExerciseTemplateCode(subject.id);
    appEl.innerHTML =
      '<section class="view-enter ' + subject.colorClass + '">' +
      '  <div class="view-top">' +
      '    <button type="button" class="back-btn" data-go="#/bai-tap">' + ICONS.arrowLeft + '<span>Chọn môn</span></button>' +
      '  </div>' +
      '  <div class="empty-card">' +
      '    <div class="empty-icon">' + (ICONS[subject.icon] || ICONS.quiz) + '</div>' +
      '    <h2>Chưa có bài tập môn ' + escapeHtml(subject.name) + '</h2>' +
      '    <p>Khi nào bạn gửi hoặc dán code bài tập vào <code>web/data/bai-tap/' + escapeHtml(subject.id) + '.js</code>, câu hỏi sẽ tự hiện tại đây theo đúng 3 dạng: 4 lựa chọn, Đúng/Sai và Trả lời ngắn.</p>' +
      '    <div class="empty-actions">' +
      '      <button type="button" class="btn btn-primary" id="btn-start-demo-quiz">' + ICONS.sparkles + '<span>Xem thử 3 dạng câu hỏi mẫu</span></button>' +
      '      <button type="button" class="btn btn-secondary" data-go="#/cong-thuc/' + escapeHtml(subject.id) + '">Xem công thức ' + escapeHtml(subject.name) + '</button>' +
      '    </div>' +
      '    <details class="code-details">' +
      '      <summary><span>Xem mẫu cấu trúc file data/bai-tap/' + escapeHtml(subject.id) + '.js</span>' + ICONS.chevronDown + '</summary>' +
      '      <div class="code-wrap">' +
      '        <button type="button" class="btn btn-secondary btn-sm copy-code-btn" data-copy-target="tpl-quiz">' + ICONS.copy + '<span>Sao chép</span></button>' +
      '        <pre id="tpl-quiz">' + escapeHtml(template) + '</pre>' +
      '      </div>' +
      '    </details>' +
      '  </div>' +
      '</section>';
  }

  function renderQuizResult(subject) {
    var totalScore = 0;
    var maxScore = 0;
    var byType = {
      mcq: { label: '4 lựa chọn', score: 0, max: 0 },
      tf: { label: 'Đúng / Sai', score: 0, max: 0 },
      short: { label: 'Trả lời ngắn', score: 0, max: 0 },
    };

    state.questions.forEach(function (q) {
      var res = scoreQuestion(q);
      totalScore += res.score;
      maxScore += res.max;
      if (byType[q.type]) {
        byType[q.type].score += res.score;
        byType[q.type].max += res.max;
      }
    });

    var pct = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
    if (!state.demoMode && maxScore > 0) {
      var scores = readStorage(STORAGE_KEY_SCORES, {});
      if (scores[subject.id] == null || pct > scores[subject.id]) {
        scores[subject.id] = pct;
        writeStorage(STORAGE_KEY_SCORES, scores);
      }
    }

    var statsHtml = Object.keys(byType).filter(function (k) { return byType[k].max > 0; }).map(function (k) {
      var item = byType[k];
      return (
        '<div class="stat-box">' +
        '  <div class="stat-label">' + escapeHtml(item.label) + '</div>' +
        '  <div class="stat-value">' + Number(item.score.toFixed(2)) + ' / ' + item.max + '</div>' +
        '</div>'
      );
    }).join('');

    appEl.innerHTML =
      '<section class="view-enter ' + subject.colorClass + '">' +
      '  <div class="view-top">' +
      '    <button type="button" class="back-btn" data-go="#/bai-tap">' + ICONS.arrowLeft + '<span>Chọn môn</span></button>' +
      '  </div>' +
      '  <div class="result-card">' +
      '    <div class="score-circle">' +
      '      <span class="score-val">' + pct + '%</span>' +
      '      <span class="score-sub">' + Number(totalScore.toFixed(2)) + '/' + maxScore + ' đ</span>' +
      '    </div>' +
      '    <h2>Hoàn thành bài ' + escapeHtml(subject.name) + (state.demoMode ? ' (Bản thử)' : '') + '</h2>' +
      '    <p style="color:var(--text-muted);margin:6px 0 0;">Bạn có thể xem lại lời giải chi tiết từng câu hoặc làm lại để cải thiện điểm.</p>' +
      '    <div class="result-breakdown">' + statsHtml + '</div>' +
      '    <div class="empty-actions" style="margin-bottom:0;">' +
      '      <button type="button" class="btn btn-primary" id="btn-review-all">Xem lại toàn bộ</button>' +
      '      <button type="button" class="btn btn-secondary" id="btn-review-wrong">Chỉ xem câu sai</button>' +
      '      <button type="button" class="btn btn-secondary" id="btn-retry-quiz">' + ICONS.rotate + '<span>Làm lại</span></button>' +
      '    </div>' +
      '  </div>' +
      '</section>';
  }

  function renderQuiz() {
    var subject = getSubject(state.subjectId);
    if (!subject) return navigate('#/bai-tap');

    var pool = getActiveExercisesPool();
    if (pool.length === 0) {
      return renderQuizEmpty(subject);
    }

    if (state.submitted && state.reviewOnlyWrong === null) {
      return renderQuizResult(subject);
    }

    var counts = { all: pool.length, mcq: 0, tf: 0, short: 0 };
    var topicsSet = {};
    pool.forEach(function (q) {
      if (counts[q.type] != null) counts[q.type]++;
      topicsSet[q.topic || 'Chung'] = true;
    });
    var topics = Object.keys(topicsSet);

    var filtered = state.questions;
    var displayList = state.reviewOnlyWrong
      ? filtered.filter(function (q) { return !scoreQuestion(q).isCorrect; })
      : filtered;

    if (displayList.length === 0) {
      appEl.innerHTML =
        '<section class="view-enter ' + subject.colorClass + '">' +
        '  <div class="view-top">' +
        '    <button type="button" class="back-btn" data-go="#/bai-tap">' + ICONS.arrowLeft + '<span>Chọn môn</span></button>' +
        '  </div>' +
        '  <div class="empty-card">' +
        '    <h2>' + (state.reviewOnlyWrong ? 'Bạn làm đúng hết!' : 'Không có câu hỏi khớp bộ lọc') + '</h2>' +
        '    <p>' + (state.reviewOnlyWrong ? 'Không có câu sai nào để xem lại.' : 'Hãy chọn dạng câu hỏi hoặc chủ đề khác.') + '</p>' +
        '    <button type="button" class="btn btn-primary" id="btn-reset-filter">Hiện tất cả câu hỏi</button>' +
        '  </div>' +
        '</section>';
      return;
    }

    if (state.currentIndex >= displayList.length) state.currentIndex = 0;
    var q = displayList[state.currentIndex];
    var ans = state.answers[q.id];
    var showFeedback = state.submitted || !!state.checked[q.id];
    var qResult = showFeedback ? scoreQuestion(q) : null;

    var answeredCount = filtered.filter(isQuestionAnswered).length;
    var progressPct = filtered.length ? Math.round((answeredCount / filtered.length) * 100) : 0;

    // Build question body by format
    var bodyHtml = '';
    if (q.type === 'mcq') {
      var letters = ['A', 'B', 'C', 'D'];
      var correctIdx = getMcqAnswerIndex(q.answer);
      bodyHtml = '<div class="options-list" role="radiogroup" aria-label="Chọn đáp án">';
      (q.options || []).forEach(function (opt, idx) {
        var cls = 'option-btn';
        if (showFeedback) {
          if (idx === correctIdx) cls += ' is-correct';
          else if (ans === idx) cls += ' is-wrong';
        } else if (ans === idx) {
          cls += ' is-selected';
        }
        bodyHtml +=
          '<button type="button" class="' + cls + '" data-mcq="' + idx + '"' + (showFeedback ? ' disabled' : '') + '>' +
          '  <span class="option-key">' + (letters[idx] || idx + 1) + '</span>' +
          '  <span class="option-text">' + escapeHtml(opt) + '</span>' +
          '</button>';
      });
      bodyHtml += '</div>';
    } else if (q.type === 'tf') {
      var tfLabels = ['a', 'b', 'c', 'd', 'e', 'f'];
      var userMap = (ans && typeof ans === 'object') ? ans : {};
      bodyHtml = '<div class="tf-list">';
      (q.statements || []).forEach(function (st, idx) {
        var picked = userMap[idx];
        var rowCls = 'tf-row';
        var trueCls = 'tf-btn';
        var falseCls = 'tf-btn';

        if (showFeedback) {
          var isRight = picked === st.answer;
          rowCls += isRight ? ' is-correct' : ' is-wrong';
          if (st.answer === true) trueCls += ' is-answer-hint';
          else falseCls += ' is-answer-hint';
          if (!isRight && picked === true) trueCls += ' is-wrong-ans';
          if (!isRight && picked === false) falseCls += ' is-wrong-ans';
        } else {
          if (picked === true) trueCls += ' is-selected';
          if (picked === false) falseCls += ' is-selected';
        }

        bodyHtml +=
          '<div class="' + rowCls + '">' +
          '  <div class="tf-statement">' +
          '    <span class="tf-label">' + (tfLabels[idx] || idx + 1) + ')</span>' +
          '    <span>' + escapeHtml(st.text) + '</span>' +
          '  </div>' +
          '  <div class="tf-buttons">' +
          '    <button type="button" class="' + trueCls + '" data-tf-idx="' + idx + '" data-tf-val="true"' + (showFeedback ? ' disabled' : '') + '>Đúng</button>' +
          '    <button type="button" class="' + falseCls + '" data-tf-idx="' + idx + '" data-tf-val="false"' + (showFeedback ? ' disabled' : '') + '>Sai</button>' +
          '  </div>' +
          '</div>';
      });
      bodyHtml += '</div>';
    } else if (q.type === 'short') {
      var shortCls = 'short-input';
      if (showFeedback) shortCls += qResult.isCorrect ? ' is-correct' : ' is-wrong';
      bodyHtml +=
        '<div class="short-box">' +
        '  <label class="short-label" for="short-answer-input">Nhập đáp số của bạn</label>' +
        '  <input id="short-answer-input" class="' + shortCls + '" type="text" inputmode="decimal" autocomplete="off" placeholder="Ví dụ: 1.25 hoặc 1,25" value="' + escapeHtml(ans || '') + '"' + (showFeedback ? ' disabled' : '') + ' />' +
        '  <span class="short-hint">Chấp nhận cả dấu chấm (.) và dấu phẩy (,) cho số thập phân.</span>' +
        '</div>';
    }

    // Explanation block
    var explainHtml = '';
    if (showFeedback) {
      var titleText = '';
      if (q.type === 'tf') {
        titleText = 'Đúng ' + qResult.rightCount + '/' + qResult.totalStatements + ' ý (' + qResult.score + 'đ / 1đ)';
      } else {
        titleText = qResult.isCorrect ? 'Chính xác!' : 'Chưa đúng';
      }
      var correctAnsNote = '';
      if (q.type === 'short' && !qResult.isCorrect) {
        var acc = Array.isArray(q.answer) ? q.answer.join(' hoặc ') : q.answer;
        correctAnsNote = 'Đáp án đúng: ' + acc + '\n';
      }
      explainHtml =
        '<div class="explain-box ' + (qResult.isCorrect ? 'is-correct' : 'is-wrong') + '">' +
        '  <div class="explain-title">' + (qResult.isCorrect ? ICONS.check : ICONS.x) + '<span>' + escapeHtml(titleText) + '</span></div>' +
        '  <div class="explain-body">' + escapeHtml(correctAnsNote + (q.explanation || 'Chưa có lời giải chi tiết.')) + '</div>' +
        '</div>';
    }

    // Navigator dots
    var dotsHtml = displayList.map(function (item, idx) {
      var cls = 'q-dot';
      if (idx === state.currentIndex) cls += ' is-current';
      if (state.submitted || state.checked[item.id]) {
        cls += scoreQuestion(item).isCorrect ? ' is-correct' : ' is-wrong';
      } else if (isQuestionAnswered(item)) {
        cls += ' is-answered';
      }
      return '<button type="button" class="' + cls + '" data-jump="' + idx + '" aria-label="Câu ' + (idx + 1) + '">' + (idx + 1) + '</button>';
    }).join('');

    var filterChips = [
      { id: 'all', label: 'Tất cả', count: counts.all },
      { id: 'mcq', label: '4 lựa chọn', count: counts.mcq },
      { id: 'tf', label: 'Đúng / Sai', count: counts.tf },
      { id: 'short', label: 'Trả lời ngắn', count: counts.short },
    ].map(function (f) {
      return (
        '<button type="button" class="chip ' + (state.quizTypeFilter === f.id ? 'is-active' : '') + '" data-qtype="' + f.id + '">' +
        escapeHtml(f.label) + ' <span class="chip-count">' + f.count + '</span></button>'
      );
    }).join('');

    var topicSelect = topics.length > 1
      ? '<select id="quiz-topic-select" class="select-box" aria-label="Chọn chủ đề"><option value="all">Mọi chủ đề</option>' +
        topics.map(function (t) {
          return '<option value="' + escapeHtml(t) + '"' + (state.quizTopicFilter === t ? ' selected' : '') + '>' + escapeHtml(t) + '</option>';
        }).join('') +
        '</select>'
      : '';

    var demoBanner = state.demoMode
      ? '<div class="demo-banner"><span><strong>Bản thử giao diện:</strong> Đang hiện 3 câu mẫu để bạn test đủ 3 dạng bài tập.</span><button type="button" class="btn btn-secondary btn-sm" id="btn-exit-demo">Thoát bản thử</button></div>'
      : '';

    var canPrev = state.currentIndex > 0;
    var canNext = state.currentIndex < displayList.length - 1;
    var checkBtnHtml = (!state.submitted && state.quizMode === 'practice' && !state.checked[q.id])
      ? '<button type="button" class="btn btn-accent" id="btn-check-q">Kiểm tra đáp án</button>'
      : '';

    var targetTopic = resolveSingleSetTopic(getTypeFilteredPool());
    var inSetPoolList = targetTopic ? getTopicSetPool(targetTopic) : getFilteredQuizPool();
    var inSetPoolCount = inSetPoolList.length;
    var estimatedSwapCount = targetTopic ? getCrossSetExtraCount(targetTopic, inSetPoolList) : 0;
    var activeSwapCount = (state.shuffleMode === 'cross-set' && targetTopic)
      ? state.questions.filter(function (item) { return (item.topic || 'Chung') !== targetTopic; }).length
      : estimatedSwapCount;
    var canShuffleInSet = inSetPoolCount > 1;
    var canShuffleCrossSet = estimatedSwapCount > 0 && inSetPoolCount > 1;
    var crossLabel = activeSwapCount > 0 ? 'Đổi ' + activeSwapCount + ' câu' : 'Đổi câu';

    var shuffleControlsHtml =
      '<div class="shuffle-group" role="group" aria-label="Chế độ trộn câu hỏi">' +
      '  <span class="shuffle-label" title="Trộn câu hỏi (giữ nguyên đáp án A, B, C, D)">' + ICONS.shuffle + '<span>Trộn:</span></span>' +
      '  <button type="button" class="shuffle-opt' + (state.shuffleMode === 'off' ? ' is-active' : '') + '" data-shuffle="off" aria-pressed="' + (state.shuffleMode === 'off' ? 'true' : 'false') + '" title="Giữ nguyên thứ tự câu hỏi gốc">Tắt</button>' +
      '  <button type="button" class="shuffle-opt' + (state.shuffleMode === 'in-set' ? ' is-active' : '') + '" data-shuffle="in-set" aria-pressed="' + (state.shuffleMode === 'in-set' ? 'true' : 'false') + '"' + (!canShuffleInSet ? ' disabled' : '') + ' title="Phần 1: Trộn trong từng phần theo thứ tự 4 lựa chọn → Đúng/Sai → Trả lời ngắn (giữ nguyên ABCD)">Trong đề</button>' +
      '  <button type="button" class="shuffle-opt' + (state.shuffleMode === 'cross-set' ? ' is-active' : '') + '" data-shuffle="cross-set" aria-pressed="' + (state.shuffleMode === 'cross-set' ? 'true' : 'false') + '"' + (!canShuffleCrossSet ? ' disabled' : '') + ' title="Phần 2: Chia đều theo tỉ lệ 20:5:5 (4 lựa chọn → Đúng/Sai → Trả lời ngắn), thay tối đa 1/2 số câu bằng câu từ đề khác (giữ nguyên tổng số câu và ABCD)">' + escapeHtml(crossLabel) + '</button>' +
      '</div>';

    appEl.innerHTML =
      '<section class="view-enter ' + subject.colorClass + '">' +
      '  <div class="view-top">' +
      '    <button type="button" class="back-btn" data-go="#/bai-tap">' + ICONS.arrowLeft + '<span>Chọn môn</span></button>' +
      '    <div class="quiz-controls">' +
      topicSelect +
      shuffleControlsHtml +
      '      <div class="segmented" role="group" aria-label="Chế độ làm bài">' +
      '        <button type="button" class="' + (state.quizMode === 'practice' ? 'is-active' : '') + '" data-qmode="practice">Luyện tập</button>' +
      '        <button type="button" class="' + (state.quizMode === 'exam' ? 'is-active' : '') + '" data-qmode="exam">Làm đề</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      demoBanner +
      '  <div class="page-heading" style="margin-bottom:14px;">' +
      '    <h1>Bài tập ' + escapeHtml(subject.name) + '</h1>' +
      '  </div>' +
      '  <div class="toolbar">' +
      '    <div class="chip-scroll" role="tablist" aria-label="Lọc theo dạng câu hỏi">' + filterChips + '</div>' +
      '  </div>' +
      '  <div class="quiz-layout">' +
      '    <article class="quiz-card">' +
      '      <div class="q-meta">' +
      '        <div class="q-badges">' +
      '          <span class="badge badge-num">Câu ' + (state.currentIndex + 1) + ' / ' + displayList.length + '</span>' +
      '          <span class="badge badge-type">' + escapeHtml(getQuestionTypeLabel(q.type)) + '</span>' +
      (q.topic ? '<span class="badge badge-topic">' + escapeHtml(q.topic) + '</span>' : '') +
      '        </div>' +
      '      </div>' +
      '      <p class="q-prompt">' + escapeHtml(q.question) + '</p>' +
      (q.image ? '<img class="q-image" src="' + escapeHtml(q.image) + '" alt="Hình minh họa câu hỏi" />' : '') +
      renderDataTable(q.table) +
      bodyHtml +
      explainHtml +
      '      <div class="quiz-card-actions">' +
      '        <button type="button" class="btn btn-secondary" id="btn-prev-q"' + (canPrev ? '' : ' disabled') + '>' + ICONS.arrowLeft + '<span>Câu trước</span></button>' +
      '        <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      checkBtnHtml +
      (canNext
        ? '<button type="button" class="btn btn-primary" id="btn-next-q"><span>Câu tiếp</span>' + ICONS.arrowRight + '</button>'
        : (!state.submitted
          ? '<button type="button" class="btn btn-primary" id="btn-submit-quiz-main">Nộp bài &amp; Chấm điểm</button>'
          : '<button type="button" class="btn btn-primary" id="btn-show-summary">Xem tổng kết</button>')) +
      '        </div>' +
      '      </div>' +
      '    </article>' +
      '    <aside class="quiz-sidebar" aria-label="Danh sách câu hỏi">' +
      '      <div class="sidebar-head"><h3>Tiến độ</h3><span class="chip-count">' + answeredCount + '/' + filtered.length + '</span></div>' +
      '      <div class="progress-track"><div class="progress-fill" style="width:' + progressPct + '%;"></div></div>' +
      '      <div class="q-grid">' + dotsHtml + '</div>' +
      (!state.submitted
        ? '<button type="button" class="btn btn-primary sidebar-submit" id="btn-submit-quiz">Nộp bài &amp; Chấm điểm</button>'
        : '<div style="display:grid;gap:8px;">' +
          '  <button type="button" class="btn btn-primary sidebar-submit" id="btn-show-summary-side">Xem bảng điểm</button>' +
          '  <button type="button" class="btn btn-secondary sidebar-submit" id="btn-retry-quiz">' + ICONS.rotate + '<span>Làm lại</span></button>' +
          '</div>') +
      '      <p class="kb-hint">Phím tắt PC: 1–4 chọn đáp án · ←/→ chuyển câu</p>' +
      '    </aside>' +
      '  </div>' +
      '  <div class="mobile-quiz-bar">' +
      '    <button type="button" class="btn btn-secondary btn-sm" id="btn-prev-mob"' + (canPrev ? '' : ' disabled') + '>Trước</button>' +
      (!state.submitted
        ? '<button type="button" class="btn btn-accent btn-sm" id="btn-mid-mob">' + (state.quizMode === 'practice' && !state.checked[q.id] ? 'Kiểm tra' : 'Nộp bài') + '</button>'
        : '<button type="button" class="btn btn-accent btn-sm" id="btn-summary-mob">Điểm số</button>') +
      '    <button type="button" class="btn btn-primary btn-sm" id="btn-next-mob"' + (canNext ? '' : ' disabled') + '>Tiếp</button>' +
      '  </div>' +
      '</section>';
  }

  /* ------------------------------------------------------------------------
     View 4: Formulas View
     ------------------------------------------------------------------------ */
  function getFormulaTemplateCode(subjectId) {
    return (
      'window.TLT12_FORMULAS.' + subjectId + ' = [\n' +
      '  {\n' +
      "    id: 'ct-" + subjectId + "-1',\n" +
      "    topic: 'Chương 1',\n" +
      "    title: 'Tên công thức / kiến thức',\n" +
      "    formula: '$$A = B + C$$', // hỗ trợ LaTeX hoặc chữ thường\n" +
      "    note: 'Giải thích ký hiệu và điều kiện áp dụng...',\n" +
      "    example: 'Ví dụ minh họa ngắn...'\n" +
      '  }\n' +
      '];'
    );
  }

  function renderFormulaEmpty(subject) {
    var template = getFormulaTemplateCode(subject.id);
    appEl.innerHTML =
      '<section class="view-enter ' + subject.colorClass + '">' +
      '  <div class="view-top">' +
      '    <button type="button" class="back-btn" data-go="#/cong-thuc">' + ICONS.arrowLeft + '<span>Chọn môn</span></button>' +
      '  </div>' +
      '  <div class="empty-card">' +
      '    <div class="empty-icon">' + (ICONS[subject.icon] || ICONS.formula) + '</div>' +
      '    <h2>Chưa có công thức môn ' + escapeHtml(subject.name) + '</h2>' +
      '    <p>Khi nào bạn dán code công thức hoặc kiến thức trọng tâm vào <code>web/data/cong-thuc/' + escapeHtml(subject.id) + '.js</code>, toàn bộ thẻ sẽ tự hiện và hỗ trợ tìm kiếm nhanh + đánh dấu sao.</p>' +
      '    <div class="empty-actions">' +
      '      <button type="button" class="btn btn-primary" id="btn-start-demo-formula">' + ICONS.sparkles + '<span>Xem thử thẻ công thức mẫu</span></button>' +
      '      <button type="button" class="btn btn-secondary" data-go="#/bai-tap/' + escapeHtml(subject.id) + '">Làm bài tập ' + escapeHtml(subject.name) + '</button>' +
      '    </div>' +
      '    <details class="code-details">' +
      '      <summary><span>Xem mẫu cấu trúc file data/cong-thuc/' + escapeHtml(subject.id) + '.js</span>' + ICONS.chevronDown + '</summary>' +
      '      <div class="code-wrap">' +
      '        <button type="button" class="btn btn-secondary btn-sm copy-code-btn" data-copy-target="tpl-formula">' + ICONS.copy + '<span>Sao chép</span></button>' +
      '        <pre id="tpl-formula">' + escapeHtml(template) + '</pre>' +
      '      </div>' +
      '    </details>' +
      '  </div>' +
      '</section>';
  }

  function renderFormula() {
    var subject = getSubject(state.subjectId);
    if (!subject) return navigate('#/cong-thuc');

    var pool = getActiveFormulasPool();
    if (pool.length === 0) {
      return renderFormulaEmpty(subject);
    }

    var stars = readStorage(STORAGE_KEY_STARS, {});
    var topicsSet = {};
    pool.forEach(function (f) {
      var t = f.topic || 'Chung';
      topicsSet[t] = (topicsSet[t] || 0) + 1;
    });
    var topics = Object.keys(topicsSet);

    var qNorm = normalizeText(state.formulaSearch);
    var filtered = pool.filter(function (f) {
      if (state.formulaTopic !== 'all' && (f.topic || 'Chung') !== state.formulaTopic) return false;
      if (state.formulaStarredOnly && !stars[f.id]) return false;
      if (!qNorm) return true;
      var hay = normalizeText([
        f.title,
        f.topic,
        f.formula,
        Array.isArray(f.options) ? f.options.join(' ') : '',
        Array.isArray(f.statements) ? f.statements.map(function (st) { return st.text; }).join(' ') : '',
        f.note,
        f.example,
      ].join(' '));
      return hay.indexOf(qNorm) !== -1;
    });

    var topicChips =
      '<button type="button" class="chip ' + (state.formulaTopic === 'all' ? 'is-active' : '') + '" data-ftopic="all">Tất cả <span class="chip-count">' + pool.length + '</span></button>' +
      topics.map(function (t) {
        return '<button type="button" class="chip ' + (state.formulaTopic === t ? 'is-active' : '') + '" data-ftopic="' + escapeHtml(t) + '">' + escapeHtml(t) + ' <span class="chip-count">' + topicsSet[t] + '</span></button>';
      }).join('');

    var optLetters = ['A', 'B', 'C', 'D'];
    var tfLabels = ['a', 'b', 'c', 'd', 'e', 'f'];
    var cardsHtml = filtered.length
      ? '<div class="formula-grid">' + filtered.map(function (f) {
          var isStarred = !!stars[f.id];
          var bodyContent = '';
          if (Array.isArray(f.options) && f.options.length > 0) {
            var correctIdx = getMcqAnswerIndex(f.answer);
            bodyContent = '<div class="formula-options">' + f.options.map(function (opt, idx) {
              var isRight = idx === correctIdx;
              return (
                '<div class="formula-opt' + (isRight ? ' is-correct' : '') + '">' +
                '  <span class="formula-opt-key">' + (optLetters[idx] || idx + 1) + '</span>' +
                '  <span class="formula-opt-text">' + escapeHtml(opt) + '</span>' +
                (isRight ? '<span class="formula-opt-check" aria-label="Đáp án đúng">' + ICONS.check + '</span>' : '') +
                '</div>'
              );
            }).join('') + '</div>';
          } else if (Array.isArray(f.statements) && f.statements.length > 0) {
            bodyContent = '<div class="formula-options">' + f.statements.map(function (st, idx) {
              var isTrue = !!st.answer;
              return (
                '<div class="formula-opt ' + (isTrue ? 'is-correct' : 'is-wrong') + '">' +
                '  <span class="formula-opt-key">' + (tfLabels[idx] || idx + 1) + '</span>' +
                '  <span class="formula-opt-text">' + escapeHtml(st.text) + '</span>' +
                '  <span class="formula-tf-tag ' + (isTrue ? 'is-true' : 'is-false') + '">' + (isTrue ? 'Đúng' : 'Sai') + '</span>' +
                '</div>'
              );
            }).join('') + '</div>';
          } else {
            bodyContent = '<div class="formula-box">' + escapeHtml(f.formula) + '</div>';
          }
          var typeBadgeHtml = f.type
            ? '<span class="badge badge-topic">' + escapeHtml(getQuestionTypeLabel(f.type)) + '</span>'
            : '';
          return (
            '<article class="formula-card">' +
            '  <div class="formula-head">' +
            '    <div>' +
            '      <h3 class="formula-title">' + escapeHtml(f.title) + '</h3>' +
            '      <div class="q-badges">' +
            '        <span class="badge badge-type">' + escapeHtml(f.topic || 'Chung') + '</span>' +
            typeBadgeHtml +
            '      </div>' +
            '    </div>' +
            '    <button type="button" class="star-btn ' + (isStarred ? 'is-starred' : '') + '" data-star="' + escapeHtml(f.id) + '" aria-label="' + (isStarred ? 'Bỏ lưu công thức' : 'Lưu công thức') + '">' +
            (isStarred ? ICONS.starFill : ICONS.star) +
            '    </button>' +
            '  </div>' +
            (f.image ? '<img class="q-image" src="' + escapeHtml(f.image) + '" alt="Hình minh họa ' + escapeHtml(f.title) + '" />' : '') +
            renderDataTable(f.table) +
            bodyContent +
            (f.note ? '<p class="formula-note">' + escapeHtml(f.note) + '</p>' : '') +
            (f.example ? '<div class="formula-example">' + escapeHtml(f.example) + '</div>' : '') +
            '</article>'
          );
        }).join('') + '</div>'
      : '<div class="empty-card"><h2>Không tìm thấy công thức phù hợp</h2><p>Thử xóa từ khóa tìm kiếm hoặc chọn lại chủ đề khác.</p></div>';

    var demoBanner = state.demoMode
      ? '<div class="demo-banner"><span><strong>Bản thử giao diện:</strong> Đang hiện 2 thẻ mẫu để bạn xem bố cục công thức.</span><button type="button" class="btn btn-secondary btn-sm" id="btn-exit-demo">Thoát bản thử</button></div>'
      : '';

    appEl.innerHTML =
      '<section class="view-enter ' + subject.colorClass + '">' +
      '  <div class="view-top">' +
      '    <button type="button" class="back-btn" data-go="#/cong-thuc">' + ICONS.arrowLeft + '<span>Chọn môn</span></button>' +
      '    <button type="button" class="chip ' + (state.formulaStarredOnly ? 'is-active' : '') + '" id="btn-toggle-starred">' +
      (state.formulaStarredOnly ? ICONS.starFill : ICONS.star) + '<span>Đã lưu</span></button>' +
      '  </div>' +
      demoBanner +
      '  <div class="page-heading" style="margin-bottom:16px;">' +
      '    <span class="page-eyebrow page-eyebrow--formula">Sổ tay TLT12</span>' +
      '    <h1>Công thức ' + escapeHtml(subject.name) + '</h1>' +
      '  </div>' +
      '  <div class="toolbar">' +
      '    <div class="toolbar-row">' +
      '      <div class="search-wrap">' + ICONS.search +
      '        <input type="search" id="formula-search-input" class="search-input" placeholder="Tìm tên công thức, chương, từ khóa..." value="' + escapeHtml(state.formulaSearch) + '" aria-label="Tìm công thức" />' +
      '      </div>' +
      '    </div>' +
      '    <div class="chip-scroll">' + topicChips + '</div>' +
      '  </div>' +
      cardsHtml +
      '</section>';
  }

  /* ------------------------------------------------------------------------
     Main Render & Events
     ------------------------------------------------------------------------ */
  function render() {
    if (state.view === 'home') renderHome();
    else if (state.view === 'baitap') renderSubjects('baitap');
    else if (state.view === 'congthuc') renderSubjects('congthuc');
    else if (state.view === 'quiz') renderQuiz();
    else if (state.view === 'formula') renderFormula();

    renderMath(appEl);
  }

  function getCurrentQuizDisplayList() {
    return state.reviewOnlyWrong
      ? state.questions.filter(function (q) { return !scoreQuestion(q).isCorrect; })
      : state.questions;
  }

  function handleCheckCurrent() {
    var list = getCurrentQuizDisplayList();
    var q = list[state.currentIndex];
    if (!q) return;
    if (!isQuestionAnswered(q)) {
      showToast('Hãy chọn hoặc nhập đáp án trước khi kiểm tra.');
      return;
    }
    state.checked[q.id] = true;
    render();
  }

  function handleSubmitQuiz() {
    if (state.questions.length === 0) return;
    state.submitted = true;
    state.reviewOnlyWrong = null; // show summary screen first
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Delegated click handler
  appEl.addEventListener('click', function (e) {
    var goBtn = e.target.closest('[data-go]');
    if (goBtn) {
      navigate(goBtn.getAttribute('data-go'));
      return;
    }

    var navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      var target = navBtn.getAttribute('data-nav');
      navigate(target === 'baitap' ? '#/bai-tap' : '#/cong-thuc');
      return;
    }

    // Copy template snippet
    var copyBtn = e.target.closest('[data-copy-target]');
    if (copyBtn) {
      var pre = document.getElementById(copyBtn.getAttribute('data-copy-target'));
      if (pre && navigator.clipboard) {
        navigator.clipboard.writeText(pre.textContent).then(function () {
          showToast('Đã sao chép mẫu code!');
        }).catch(function () {
          showToast('Không sao chép tự động được, hãy bôi đen và copy.');
        });
      }
      return;
    }

    // Demo toggles
    if (e.target.closest('#btn-start-demo-quiz')) {
      state.demoMode = true;
      state.quizTypeFilter = 'all';
      state.quizTopicFilter = 'all';
      state.shuffleMode = 'off';
      rebuildQuizQuestions();
      render();
      return;
    }
    if (e.target.closest('#btn-start-demo-formula')) {
      state.demoMode = true;
      state.formulaSearch = '';
      state.formulaTopic = 'all';
      state.formulaStarredOnly = false;
      render();
      return;
    }
    if (e.target.closest('#btn-exit-demo')) {
      state.demoMode = false;
      state.shuffleMode = 'off';
      if (state.view === 'quiz') rebuildQuizQuestions();
      render();
      return;
    }

    // Quiz filters & modes
    var qTypeBtn = e.target.closest('[data-qtype]');
    if (qTypeBtn) {
      state.quizTypeFilter = qTypeBtn.getAttribute('data-qtype');
      rebuildQuizQuestions();
      render();
      return;
    }
    var qModeBtn = e.target.closest('[data-qmode]');
    if (qModeBtn) {
      state.quizMode = qModeBtn.getAttribute('data-qmode');
      state.checked = {};
      render();
      return;
    }
    var shuffleOptBtn = e.target.closest('[data-shuffle]');
    if (shuffleOptBtn && !shuffleOptBtn.disabled) {
      setShuffleMode(shuffleOptBtn.getAttribute('data-shuffle'));
      return;
    }
    if (e.target.closest('#btn-reset-filter')) {
      state.quizTypeFilter = 'all';
      state.quizTopicFilter = 'all';
      state.reviewOnlyWrong = false;
      rebuildQuizQuestions();
      render();
      return;
    }

    // MCQ selection
    var mcqBtn = e.target.closest('[data-mcq]');
    if (mcqBtn && !mcqBtn.disabled) {
      var list = getCurrentQuizDisplayList();
      var q = list[state.currentIndex];
      if (!q) return;
      state.answers[q.id] = parseInt(mcqBtn.getAttribute('data-mcq'), 10);
      render();
      return;
    }

    // True/False selection
    var tfBtn = e.target.closest('[data-tf-idx]');
    if (tfBtn && !tfBtn.disabled) {
      var listTf = getCurrentQuizDisplayList();
      var qTf = listTf[state.currentIndex];
      if (!qTf) return;
      var idx = parseInt(tfBtn.getAttribute('data-tf-idx'), 10);
      var val = tfBtn.getAttribute('data-tf-val') === 'true';
      if (!state.answers[qTf.id] || typeof state.answers[qTf.id] !== 'object') {
        state.answers[qTf.id] = {};
      }
      state.answers[qTf.id][idx] = val;
      render();
      return;
    }

    // Jump to question
    var jumpBtn = e.target.closest('[data-jump]');
    if (jumpBtn) {
      state.currentIndex = parseInt(jumpBtn.getAttribute('data-jump'), 10);
      render();
      return;
    }

    // Navigation & actions
    if (e.target.closest('#btn-prev-q') || e.target.closest('#btn-prev-mob')) {
      if (state.currentIndex > 0) {
        state.currentIndex--;
        render();
      }
      return;
    }
    if (e.target.closest('#btn-next-q') || e.target.closest('#btn-next-mob')) {
      var dList = getCurrentQuizDisplayList();
      if (state.currentIndex < dList.length - 1) {
        state.currentIndex++;
        render();
      }
      return;
    }
    if (e.target.closest('#btn-check-q')) {
      handleCheckCurrent();
      return;
    }
    if (e.target.closest('#btn-mid-mob')) {
      var cur = getCurrentQuizDisplayList()[state.currentIndex];
      if (cur && state.quizMode === 'practice' && !state.checked[cur.id]) handleCheckCurrent();
      else handleSubmitQuiz();
      return;
    }
    if (e.target.closest('#btn-submit-quiz') || e.target.closest('#btn-submit-quiz-main')) {
      handleSubmitQuiz();
      return;
    }
    if (e.target.closest('#btn-show-summary') || e.target.closest('#btn-show-summary-side') || e.target.closest('#btn-summary-mob')) {
      state.reviewOnlyWrong = null;
      render();
      return;
    }
    if (e.target.closest('#btn-review-all')) {
      state.reviewOnlyWrong = false;
      state.currentIndex = 0;
      render();
      return;
    }
    if (e.target.closest('#btn-review-wrong')) {
      state.reviewOnlyWrong = true;
      state.currentIndex = 0;
      render();
      return;
    }
    if (e.target.closest('#btn-retry-quiz')) {
      rebuildQuizQuestions();
      render();
      return;
    }

    // Formula controls
    var fTopicBtn = e.target.closest('[data-ftopic]');
    if (fTopicBtn) {
      state.formulaTopic = fTopicBtn.getAttribute('data-ftopic');
      render();
      return;
    }
    if (e.target.closest('#btn-toggle-starred')) {
      state.formulaStarredOnly = !state.formulaStarredOnly;
      render();
      return;
    }
    var starBtn = e.target.closest('[data-star]');
    if (starBtn) {
      var fid = starBtn.getAttribute('data-star');
      var stars = readStorage(STORAGE_KEY_STARS, {});
      if (stars[fid]) delete stars[fid];
      else stars[fid] = true;
      writeStorage(STORAGE_KEY_STARS, stars);
      render();
      return;
    }
  });

  // Delegated input/change handlers
  appEl.addEventListener('input', function (e) {
    if (e.target.id === 'short-answer-input') {
      var q = getCurrentQuizDisplayList()[state.currentIndex];
      if (q) state.answers[q.id] = e.target.value;
    } else if (e.target.id === 'formula-search-input') {
      state.formulaSearch = e.target.value;
      var pos = e.target.selectionStart;
      render();
      var inp = document.getElementById('formula-search-input');
      if (inp) {
        inp.focus();
        try { inp.setSelectionRange(pos, pos); } catch (err) {}
      }
    }
  });

  appEl.addEventListener('change', function (e) {
    if (e.target.id === 'quiz-topic-select') {
      state.quizTopicFilter = e.target.value;
      if (e.target.value === 'all') {
        state.shuffleMode = 'off';
      }
      rebuildQuizQuestions();
      render();
    }
  });

  // PC Keyboard shortcuts in quiz view
  document.addEventListener('keydown', function (e) {
    if (state.view !== 'quiz' || (state.submitted && state.reviewOnlyWrong === null)) return;
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    var list = getCurrentQuizDisplayList();
    var q = list[state.currentIndex];
    if (!q) return;

    if (e.key === 'ArrowLeft' && state.currentIndex > 0) {
      state.currentIndex--;
      render();
    } else if (e.key === 'ArrowRight' && state.currentIndex < list.length - 1) {
      state.currentIndex++;
      render();
    } else if (q.type === 'mcq' && !state.submitted && !state.checked[q.id]) {
      var idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx === -1) idx = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase());
      if (idx !== -1 && idx < (q.options || []).length) {
        state.answers[q.id] = idx;
        render();
      }
    }
  });

  // Header controls
  document.getElementById('btn-home').addEventListener('click', function () {
    navigate('#/');
  });
  document.querySelectorAll('.header-nav .nav-pill').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-nav');
      navigate(target === 'baitap' ? '#/bai-tap' : '#/cong-thuc');
    });
  });

  // Theme switcher
  document.getElementById('btn-theme').addEventListener('click', function () {
    var current = document.documentElement.getAttribute('data-theme') || 'light';
    var next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem(STORAGE_KEY_THEME, next); } catch (e) {}
  });

  // Boot
  window.addEventListener('hashchange', handleHashChange);
  handleHashChange();
})();
