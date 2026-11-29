/* Ganga River Explorer (Milestone 4 Pilot): animated polyline + confluence markers. */
(function (global) {
  'use strict';
  var HML = (global.HML = global.HML || {});

  var SPEEDS = [1, 2, 4];

  HML.riverLab = {
    _map: null,
    _data: null,
    _latlngs: [],
    _group: null,
    _baseLine: null,
    _animLine: null,
    _cursor: 0,
    _playing: false,
    _speedIdx: 0,
    _timer: null,
    _els: null,

    init: function (map, els) {
      var self = this;
      this._map = map;
      this._els = els;

      els.playBtn.addEventListener('click', function () { self.togglePlay(); });
      els.replayBtn.addEventListener('click', function () { self.replay(); });
      els.speedBtn.addEventListener('click', function () { self.cycleSpeed(); });

      return HML.data.loadJSON('data/rivers/ganga_pilot.json').then(function (data) {
        self._data = data;
        self._latlngs = (data.path_lonlat || []).map(function (pt) { return [pt[1], pt[0]]; });
      });
    },

    enter: function () {
      var self = this;
      if (!this._map || !this._data) return;
      if (!this._group) {
        this._group = L.layerGroup();
        this._baseLine = L.polyline(this._latlngs, {
          color: '#93c5fd', weight: 3, opacity: 0.65, dashArray: '5, 5'
        }).addTo(this._group);
        this._animLine = L.polyline([], {
          color: '#0284c7', weight: 4.5, opacity: 0.95
        }).addTo(this._group);

        (this._data.milestones || []).forEach(function (m) {
          var marker = L.circleMarker([m.lat, m.lon], {
            radius: 6, color: '#0c4a6e', weight: 1.5, fillColor: '#38bdf8', fillOpacity: 0.9
          });
          marker.on('click', function () { self._showMilestone(m); });
          marker.addTo(this._group);
        });
      }
      this._group.addTo(this._map);
      if (this._latlngs.length) {
        this._map.fitBounds(this._baseLine.getBounds(), { padding: [24, 24], maxZoom: 7 });
      }
      this._showIntroCard();
      this.replay();
    },

    leave: function () {
      this.pause();
      if (this._group && this._map && this._map.hasLayer(this._group)) {
        this._map.removeLayer(this._group);
      }
    },

    togglePlay: function () {
      if (this._playing) {
        this.pause();
      } else {
        if (this._cursor >= this._latlngs.length) this._cursor = 0;
        this._playing = true;
        this._els.playBtn.textContent = '⏸ रोकें';
        this._tick();
      }
    },

    pause: function () {
      this._playing = false;
      if (this._timer) {
        clearTimeout(this._timer);
        this._timer = null;
      }
      if (this._els && this._els.playBtn) {
        this._els.playBtn.textContent = '▶ चलाएँ';
      }
    },

    replay: function () {
      this.pause();
      this._cursor = 0;
      if (this._animLine) this._animLine.setLatLngs([]);
      this._updateProgress();
      this.togglePlay();
    },

    cycleSpeed: function () {
      this._speedIdx = (this._speedIdx + 1) % SPEEDS.length;
      this._els.speedBtn.textContent = 'गति: ' + SPEEDS[this._speedIdx] + 'x';
    },

    _tick: function () {
      var self = this;
      if (!this._playing) return;
      var step = 8 * SPEEDS[this._speedIdx];
      this._cursor = Math.min(this._cursor + step, this._latlngs.length);
      this._animLine.setLatLngs(this._latlngs.slice(0, this._cursor));
      this._updateProgress();

      if (this._cursor < this._latlngs.length) {
        this._timer = setTimeout(function () { self._tick(); }, 45);
      } else {
        this.pause();
      }
    },

    _updateProgress: function () {
      var pct = this._latlngs.length ? Math.round((this._cursor / this._latlngs.length) * 100) : 0;
      this._els.progress.textContent = pct + '%';
    },

    _showIntroCard: function () {
      var d = this._data;
      var card = this._els.card;
      card.innerHTML = '';
      var h = document.createElement('h3');
      h.textContent = d.name_hi + ' (~' + d.length_km_approx + ' किमी)';
      var p1 = document.createElement('p');
      p1.className = 'state-meta';
      p1.textContent = 'उद्गम परिभाषा: ' + d.origin_definition.name_hi;
      var p2 = document.createElement('p');
      p2.className = 'state-desc';
      p2.textContent = d.origin_definition.note_hi + ' मुहाना: ' + d.mouth_hi + '। नीले बिंदुओं पर टैप करके संगम व शहर देखें।';
      var src = document.createElement('p');
      src.className = 'state-source';
      src.textContent = 'स्रोत: ' + d.source + ' · लाइसेंस: ' + d.license;
      card.appendChild(h);
      card.appendChild(p1);
      card.appendChild(p2);
      card.appendChild(src);
      card.hidden = false;
      this._els.onReveal();
    },

    _showMilestone: function (m) {
      var card = this._els.card;
      card.innerHTML = '';
      var h = document.createElement('h3');
      h.textContent = m.name_hi;
      var p = document.createElement('p');
      p.className = 'state-desc';
      p.textContent = m.fact_hi;
      card.appendChild(h);
      card.appendChild(p);
      card.hidden = false;
      this._els.onReveal();
    }
  };
})(window);
