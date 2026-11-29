/* Bootstrap: starts the map, loads 36 States/UTs GeoJSON, search, layers & manifest. */
(function () {
  'use strict';
  var HML = (window.HML = window.HML || {});
  var statusEl = document.getElementById('status');
  var listEl = document.getElementById('modules');
  var panelEl = document.getElementById('infoPanel');
  var panelToggleEl = document.getElementById('panelToggle');
  var fontToggleEl = document.getElementById('fontToggle');
  var stateCardEl = document.getElementById('stateCard');
  var emptyHintEl = document.getElementById('emptyHint');
  var searchInputEl = document.getElementById('searchInput');
  var searchResultsEl = document.getElementById('searchResults');
  var toggleStatesEl = document.getElementById('toggleStates');
  var toggleUTsEl = document.getElementById('toggleUTs');

  var STATUS_LABELS = {
    pending: 'डेटा प्रतीक्षित',
    partially_verified: 'आंशिक रूप से सत्यापित',
    verified: 'सत्यापित'
  };

  function setStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.className = 'status ' + (kind || '');
  }

  function showPanel() {
    if (panelEl && panelEl.classList.contains('collapsed')) {
      panelEl.classList.remove('collapsed');
      panelToggleEl.textContent = 'छुपाएँ ▾';
      panelToggleEl.setAttribute('aria-expanded', 'true');
      if (HML.map) setTimeout(function () { HML.map.invalidateSize(); }, 50);
    }
  }

  function renderStateCard(props) {
    if (!stateCardEl || !props) return;
    stateCardEl.innerHTML = '';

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

    var src = document.createElement('p');
    src.className = 'state-source';
    src.textContent = 'स्रोत: ' + ((props.source && props.source.publisher) || 'DataMeet') +
      ' · लाइसेंस: ' + (props.license || 'CC-BY-4.0');

    stateCardEl.appendChild(header);
    stateCardEl.appendChild(cap);
    stateCardEl.appendChild(desc);
    stateCardEl.appendChild(src);
    stateCardEl.hidden = false;
    if (emptyHintEl) emptyHintEl.hidden = true;
    showPanel();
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
      listEl.appendChild(li);
    });
  }

  function setupLayerToggle(btn, groupName) {
    if (!btn) return;
    btn.addEventListener('click', function () {
      var active = btn.classList.toggle('active');
      btn.setAttribute('aria-pressed', String(active));
      HML.statesLayer.setGroupVisible(groupName, active);
    });
  }

  function setupSearch() {
    if (!searchInputEl || !searchResultsEl) return;
    searchInputEl.addEventListener('input', function () {
      var matches = HML.statesLayer.search(searchInputEl.value);
      searchResultsEl.innerHTML = '';
      if (!matches.length) {
        searchResultsEl.hidden = true;
        return;
      }
      matches.forEach(function (p) {
        var li = document.createElement('li');
        li.textContent = p.name_hi + ' (' + p.name_en + ') — ' + p.capital_hi;
        li.addEventListener('click', function () {
          searchResultsEl.hidden = true;
          searchInputEl.value = p.name_hi;
          HML.statesLayer.selectById(p.id, true);
        });
        searchResultsEl.appendChild(li);
      });
      searchResultsEl.hidden = false;
    });
  }

  if (panelToggleEl && panelEl) {
    panelToggleEl.addEventListener('click', function () {
      var collapsed = panelEl.classList.toggle('collapsed');
      panelToggleEl.textContent = collapsed ? 'दिखाएँ ▴' : 'छुपाएँ ▾';
      panelToggleEl.setAttribute('aria-expanded', String(!collapsed));
      if (HML.map) setTimeout(function () { HML.map.invalidateSize(); }, 50);
    });
  }

  if (fontToggleEl) {
    fontToggleEl.addEventListener('click', function () {
      var large = document.body.classList.toggle('font-lg');
      fontToggleEl.textContent = large ? 'अ-' : 'अ+';
    });
  }

  if (typeof L === 'undefined') {
    setStatus('Leaflet लोड नहीं हुआ। Build के दौरान scripts/fetch_leaflet.sh सफल होना चाहिए।', 'error');
  } else {
    try {
      HML.map = HML.mapCore.create('map');
      HML.data.loadJSON('data/states/india_states.geojson')
        .then(function (geojson) {
          var count = HML.statesLayer.init(HML.map, geojson, renderStateCard);
          setStatus('भारत के ' + count + ' राज्य/UT तैयार हैं (टैप करके देखें)।', 'ok');
          setupLayerToggle(toggleStatesEl, 'state');
          setupLayerToggle(toggleUTsEl, 'ut');
          setupSearch();
        })
        .catch(function (e) {
          setStatus('सीमा-डेटा लोड नहीं हुआ: ' + e.message, 'error');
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
      listEl.appendChild(li);
    });
})();
