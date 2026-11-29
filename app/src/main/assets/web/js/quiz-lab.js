/* Map Lab Quiz: tap the correct State/UT on the India map, with Mistake Book. */
(function (global) {
  'use strict';
  var HML = (global.HML = global.HML || {});
  var MISTAKE_KEY = 'hml_quiz_mistakes_v1';

  var CATEGORIES = [
    { id: 'all', label: 'सभी' },
    { id: 'capitals', label: 'राजधानियाँ' },
    { id: 'parks', label: 'National Parks' },
    { id: 'lakes', label: 'झीलें' },
    { id: 'passes', label: 'दर्रे' },
    { id: 'dams', label: 'बाँध' },
    { id: 'ports', label: 'बंदरगाह' },
    { id: 'mistakes', label: 'गलत सवाल' }
  ];

  function loadMistakes() {
    try {
      var raw = global.localStorage.getItem(MISTAKE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveMistake(id, add) {
    var list = loadMistakes();
    var idx = list.indexOf(id);
    if (add && idx === -1) list.push(id);
    if (!add && idx !== -1) list.splice(idx, 1);
    try { global.localStorage.setItem(MISTAKE_KEY, JSON.stringify(list)); } catch (e) {}
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
    }
    return copy;
  }

  HML.quizLab = {
    _allItems: [],
    _round: [],
    _idx: 0,
    _correct: 0,
    _answered: false,
    _cat: 'all',
    _els: null,

    init: function (els) {
      var self = this;
      this._els = els;
      this._renderChips();
      return HML.data.loadJSON('data/quiz/quiz_items.json').then(function (data) {
        self._allItems = Array.isArray(data.items) ? data.items : [];
      });
    },

    _renderChips: function () {
      var self = this;
      var box = this._els.chips;
      box.innerHTML = '';
      CATEGORIES.forEach(function (c) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip' + (c.id === self._cat ? ' active' : '');
        btn.textContent = c.label;
        btn.addEventListener('click', function () {
          self._cat = c.id;
          self._renderChips();
          self.startRound();
        });
        box.appendChild(btn);
      });
    },

    startRound: function () {
      var pool;
      if (this._cat === 'mistakes') {
        var ids = loadMistakes();
        pool = this._allItems.filter(function (it) { return ids.indexOf(it.id) !== -1; });
      } else if (this._cat === 'all') {
        pool = this._allItems;
      } else {
        var cat = this._cat;
        pool = this._allItems.filter(function (it) { return it.category === cat; });
      }

      this._round = shuffle(pool).slice(0, 10);
      this._idx = 0;
      this._correct = 0;
      this._answered = false;
      this._els.resultCard.hidden = true;
      HML.statesLayer.resetStyles();
      this._showQuestion();
    },

    _showQuestion: function () {
      var els = this._els;
      if (!this._round.length) {
        els.score.textContent = '0/0';
        els.question.textContent = this._cat === 'mistakes'
          ? 'अभी कोई गलत सवाल सेव नहीं है! दूसरे वर्ग से अभ्यास करें।'
          : 'इस वर्ग में सवाल उपलब्ध नहीं हैं।';
        els.resultCard.hidden = true;
        return;
      }
      if (this._idx >= this._round.length) {
        els.score.textContent = this._round.length + '/' + this._round.length + ' ✓' + this._correct;
        els.question.textContent = 'राउंड पूरा हुआ! स्कोर: ' + this._correct + '/' + this._round.length;
        this._renderDoneCard();
        return;
      }
      var q = this._round[this._idx];
      this._answered = false;
      els.score.textContent = (this._idx + 1) + '/' + this._round.length + ' ✓' + this._correct;
      els.question.textContent = q.question_hi;
      els.resultCard.hidden = true;
      HML.statesLayer.resetStyles();
    },

    handleMapTap: function (props) {
      if (this._answered || !this._round.length || this._idx >= this._round.length) return;
      this._answered = true;
      var q = this._round[this._idx];
      var isRight = props.id === q.answer_state_id;
      if (isRight) {
        this._correct += 1;
        saveMistake(q.id, false);
        HML.statesLayer.highlightQuiz(q.answer_state_id, null);
      } else {
        saveMistake(q.id, true);
        HML.statesLayer.highlightQuiz(q.answer_state_id, props.id);
      }
      this._renderAnswerCard(q, isRight, props);
    },

    _renderAnswerCard: function (q, isRight, tappedProps) {
      var self = this;
      var card = this._els.resultCard;
      card.innerHTML = '';

      var head = document.createElement('div');
      head.className = 'state-card-head';
      var title = document.createElement('h3');
      title.textContent = isRight ? 'सही उत्तर!' : 'गलत — आपने चुना: ' + tappedProps.name_hi;
      var tag = document.createElement('span');
      tag.className = 'chip-tag ' + (isRight ? 'ok' : 'err');
      tag.textContent = isRight ? '+1 अंक' : 'गलत';
      head.appendChild(title);
      head.appendChild(tag);

      var exp = document.createElement('p');
      exp.className = 'state-desc';
      exp.textContent = q.explanation_hi;

      var actions = document.createElement('div');
      actions.className = 'card-actions';
      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'action-btn';
      nextBtn.textContent = (this._idx + 1 < this._round.length) ? 'आगे →' : 'परिणाम देखें →';
      nextBtn.addEventListener('click', function () {
        self._idx += 1;
        self._showQuestion();
      });
      actions.appendChild(nextBtn);

      card.appendChild(head);
      card.appendChild(exp);
      card.appendChild(actions);
      card.hidden = false;
      this._els.onReveal();
    },

    _renderDoneCard: function () {
      var self = this;
      var card = this._els.resultCard;
      card.innerHTML = '';
      var title = document.createElement('h3');
      title.textContent = 'अभ्यास पूरा! आपका स्कोर: ' + this._correct + ' / ' + this._round.length;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-btn';
      btn.textContent = 'नया राउंड शुरू करें ↺';
      btn.addEventListener('click', function () { self.startRound(); });
      card.appendChild(title);
      card.appendChild(btn);
      card.hidden = false;
      this._els.onReveal();
    }
  };
})(window);
