/* Bootstrap: wires Explore (States/Districts/Rivers), Map Lab Quiz, and Ganga River Lab. */
(function () {
  'use strict';
  var HML = (window.HML = window.HML || {});
  var explorerData = {};
  var currentMode = 'explore';
  var currentStateId = null;

  var els = {
    status: document.getElementById('status'),
    modules: document.getElementById('modules'),
    panel: document.getElementById('infoPanel'),
    panelToggle: document.getElementById('panelToggle'),
    fontToggle: document.getElementById('fontToggle'),
    modeBadge: document.getElementById('modeBadge'),
    exploreToolbar: document.getElementById('exploreToolbar'),
    quizToolbar: document.getElementById('quizToolbar'),
    riverToolbar: document.getElementById('riverToolbar'),
    stateCard: document.getElementById('stateCard'),
    quizResultCard: document.getElementById('quizResultCard'),
    riverCard: document.getElementById('riverCard'),
    emptyHint: document.getElementById('emptyHint'),
    searchInput: document.getElementById('searchInput'),
    searchResults: document.getElementById('searchResults'),
    toggleStates: document.getElementById('toggleStates'),
    toggleUTs: document.getElementById('toggleUTs'),
    toggleRivers: document.getElementById('toggleRivers'),
    quizChips: document.getElementById('quizChips'),
    quizScore: document.getElementById('quizScore'),
    quizQuestion: document.getElementById('quizQuestion'),
    riverPlayBtn: document.getElementById('riverPlayBtn'),
    riverReplayBtn: document.getElementById('riverReplayBtn'),
    riverSpeedBtn: document.getElementById('riverSpeedBtn'),
    riverProgress: document.getElementById('riverProgress')
  };

  var STATUS_LABELS = {
    pending: 'डेटा प्रतीक्षित',
    partially_verified: 'आंशिक रूप से सत्यापित',
    verified: 'सत्यापित'
  };

  function setStatus(text, kind) {
    els.status.textContent = text;
    els.status.className = 'status ' + (kind || '');
  }

  function showPanel() {
    if (els.panel && els.panel.classList.contains('collapsed')) {
      els.panel.classList.remove('collapsed');
      els.panelToggle.textContent = 'छुपाएँ ▾';
      els.panelToggle.setAttribute('aria-expanded', 'true');
      if (HML.map) setTimeout(function () { HML.map.invalidateSize(); }, 50);
    }
  }

  function renderStateCard(props) {
    if (!els.stateCard || !props) return;
    currentStateId = props.id;
    els.stateCard.innerHTML = '';

    var header = document.createElement('div');
    header.className = 'state-card-head';
    var title = document.createElement('h3');
    title.textContent = props.name_hi + ' (' + props.name_en + ')';
    var tag = document.createElement('span');
    tag.className = 'chip-tag ' + (props.type === 'ut' ? 'ut' : 'state');
    tag.textContent = props.category || (props.type === 'ut' ? 'केंद्रशासित प्रदेश' : 'राज्य');
    header.appendChild(title);
    header.appendChild(tag);

    var cap = document.createElement('p');
    cap.className = 'state-meta';
    cap.textContent = 'राजधानी: ' + (props.capital_hi || '—') +
      (props.capital_en ? ' (' + props.capital_en + ')' : '');

    var desc = document.createElement('p');
    desc.className = 'state-desc';
    desc.textContent = props.description || '';

    els.stateCard.appendChild(header);
    els.stateCard.appendChild(cap);
    els.stateCard.appendChild(desc);

    var extra = explorerData[props.id];
    if (extra) {
      if (Array.isArray(extra.neighbors) && extra.neighbors.length) {
        var nb = document.createElement('p');
        nb.className = 'state-desc';
        nb.textContent = 'सीमा साझा करने वाले राज्य/UT: ' + extra.neighbors.join(', ');
        els.stateCard.appendChild(nb);
      }
      if (Array.isArray(extra.highlights) && extra.highlights.length) {
        var ul = document.createElement('ul');
        ul.className = 'fact-list';
        extra.highlights.forEach(function (item) {
          var li = document.createElement('li');
          li.textContent = item;
          ul.appendChild(li);
        });
        els.stateCard.appendChild(ul);
      }
    }

    var actions = document.createElement('div');
    actions.className = 'card-actions';
    var distBtn = document.createElement('button');
    distBtn.type = 'button';
    distBtn.className = 'action-btn';
    distBtn.textContent = 'जिले देखें (Census 2011)';
    distBtn.addEventListener('click', function () {
      distBtn.disabled = true;
      distBtn.textContent = 'लोड हो रहे हैं…';
      HML.statesLayer.showDistricts(props.id, function (count) {
        distBtn.textContent = count + ' जिले दिख रहे हैं (2011 सीमा)';
        setStatus(props.name_hi + ': ' + count + ' जिले (2011 के बाद बने नए जिलों की सीमा उपलब्ध नहीं)।', 'ok');
      }).catch(function () {
        distBtn.textContent = 'सीमा उपलब्ध नहीं';
      });
    });

    var clearDistBtn = document.createElement('button');
    clearDistBtn.type = 'button';
    clearDistBtn.className = 'action-btn secondary';
    clearDistBtn.textContent = 'जिले हटाएँ';
    clearDistBtn.addEventListener('click', function () {
      HML.statesLayer.clearDistricts();
      distBtn.disabled = false;
      distBtn.textContent = 'जिले देखें (Census 2011)';
    });

    actions.appendChild(distBtn);
    actions.appendChild(clearDistBtn);
    els.stateCard.appendChild(actions);

    var src = document.createElement('p');
    src.className = 'state-source';
    src.textContent = 'सीमा: DataMeet (CC BY 4.0) · परीक्षा तथ्य स्थिति: pending (Research फ़ाइल)';
    els.stateCard.appendChild(src);

    els.stateCard.hidden = false;
    if (els.emptyHint) els.emptyHint.hidden = true;
    showPanel();
  }

  function switchMode(mode) {
    currentMode = mode;
    document.querySelectorAll('.nav-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-mode') === mode);
    });
    els.exploreToolbar.hidden = mode !== 'explore';
    els.quizToolbar.hidden = mode !== 'quiz';
    els.riverToolbar.hidden = mode !== 'river';
    els.searchResults.hidden = true;

    els.stateCard.hidden = true;
    els.quizResultCard.hidden = true;
    els.riverCard.hidden = true;
    els.emptyHint.hidden = mode !== 'explore';

    HML.statesLayer.clearDistricts();
    HML.riverLab.leave();

    if (mode === 'explore') {
      els.modeBadge.textContent = 'Explore';
      HML.statesLayer.setTapOverride(null);
      HML.statesLayer.resetStyles();
      setStatus('भारत के 36 राज्य/UT तैयार हैं (टैप करके देखें)।', 'ok');
    } else if (mode === 'quiz') {
      els.modeBadge.textContent = 'Map Lab';
      HML.statesLayer.setGroupVisible('state', true);
      HML.statesLayer.setGroupVisible('ut', true);
      HML.statesLayer.setTapOverride(function (props) {
        HML.quizLab.handleMapTap(props);
      });
      HML.mapCore.resetView(HML.map);
      setStatus('नक्शे पर सही राज्य/UT चुनें।', 'ok');
      HML.quizLab.startRound();
    } else if (mode === 'river') {
      els.modeBadge.textContent = 'River Lab';
      HML.statesLayer.setTapOverride(null);
      HML.statesLayer.resetStyles();
      setStatus('गंगा नदी एनीमेशन — Play/Pause से प्रवाह देखें।', 'ok');
      HML.riverLab.enter();
    }
    if (HML.map) setTimeout(function () { HML.map.invalidateSize(); }, 60);
  }

  function renderModules(manifest) {
    if (!manifest || !Array.isArray(manifest.modules)) {
      throw new Error('manifest.modules सूची मान्य नहीं है');
    }
    manifest.modules.forEach(function (m) {
      var li = document.createElement('li');
      var name = document.createElement('span');
      var tag = document.createElement('span');
      name.textContent = m.name_hi + ' (' + m.name_en + ')';
      tag.className = 'tag' + (m.status === 'verified' ? ' ok' : '');
      tag.textContent = STATUS_LABELS[m.status] || m.status;
      li.appendChild(name);
      li.appendChild(tag);
      els.modules.appendChild(li);
    });
  }

  function setupLayerToggle(btn, fn) {
    if (!btn) return;
    btn.addEventListener('click', function () {
      var active = btn.classList.toggle('active');
      btn.setAttribute('aria-pressed', String(active));
      fn(active);
    });
  }

  function setupSearch() {
    if (!els.searchInput || !els.searchResults) return;
    els.searchInput.addEventListener('input', function () {
      var matches = HML.statesLayer.search(els.searchInput.value);
      els.searchResults.innerHTML = '';
      if (!matches.length) {
        els.searchResults.hidden = true;
        return;
      }
      matches.forEach(function (p) {
        var li = document.createElement('li');
        li.textContent = p.name_hi + ' (' + p.name_en + ') — ' + p.capital_hi;
        li.addEventListener('click', function () {
          els.searchResults.hidden = true;
          els.searchInput.value = p.name_hi;
          HML.statesLayer.selectById(p.id, true);
        });
        els.searchResults.appendChild(li);
      });
      els.searchResults.hidden = false;
    });
  }

  if (els.panelToggle && els.panel) {
    els.panelToggle.addEventListener('click', function () {
      var collapsed = els.panel.classList.toggle('collapsed');
      els.panelToggle.textContent = collapsed ? 'दिखाएँ ▴' : 'छुपाएँ ▾';
      els.panelToggle.setAttribute('aria-expanded', String(!collapsed));
      if (HML.map) setTimeout(function () { HML.map.invalidateSize(); }, 50);
    });
  }

  if (els.fontToggle) {
    els.fontToggle.addEventListener('click', function () {
      var large = document.body.classList.toggle('font-lg');
      els.fontToggle.textContent = large ? 'अ-' : 'अ+';
    });
  }

  document.querySelectorAll('.nav-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchMode(btn.getAttribute('data-mode'));
    });
  });

  if (typeof L === 'undefined') {
    setStatus('Leaflet लोड नहीं हुआ। Build के दौरान scripts/fetch_leaflet.sh सफल होना चाहिए।', 'error');
  } else {
    try {
      HML.map = HML.mapCore.create('map');
      Promise.all([
        HML.data.loadJSON('data/states/india_states.geojson'),
        HML.data.loadJSON('data/culture/state_explorer.json'),
        HML.quizLab.init({
          chips: els.quizChips,
          score: els.quizScore,
          question: els.quizQuestion,
          resultCard: els.quizResultCard,
          onReveal: showPanel
        }),
        HML.riverLab.init(HML.map, {
          playBtn: els.riverPlayBtn,
          replayBtn: els.riverReplayBtn,
          speedBtn: els.riverSpeedBtn,
          progress: els.riverProgress,
          card: els.riverCard,
          onReveal: showPanel
        })
      ]).then(function (results) {
        var geojson = results[0];
        explorerData = (results[1] && results[1].states) || {};
        var count = HML.statesLayer.init(HML.map, geojson, renderStateCard);
        setStatus('भारत के ' + count + ' राज्य/UT तैयार हैं (टैप करके देखें)।', 'ok');
        setupLayerToggle(els.toggleStates, function (v) { HML.statesLayer.setGroupVisible('state', v); });
        setupLayerToggle(els.toggleUTs, function (v) { HML.statesLayer.setGroupVisible('ut', v); });
        setupLayerToggle(els.toggleRivers, function (v) { HML.statesLayer.setRiversVisible(v); });
        setupSearch();
      }).catch(function (e) {
        setStatus('डेटा लोड नहीं हुआ: ' + e.message, 'error');
      });
    } catch (e) {
      setStatus('नक्शा शुरू नहीं हो सका: ' + e.message, 'error');
    }
  }

  HML.data.loadJSON('data/manifest.json')
    .then(renderModules)
    .catch(function (e) {
      var li = document.createElement('li');
      li.textContent = 'डेटा-सूची लोड नहीं हुई: ' + e.message;
      els.modules.appendChild(li);
    });
})();
