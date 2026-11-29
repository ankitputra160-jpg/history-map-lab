/* Manages States/UTs, on-demand District boundaries, and Indian Rivers GeoJSON layers. */
(function (global) {
  'use strict';
  var HML = (global.HML = global.HML || {});

  var SMALL_IDS = {
    ut_ch: true, ut_dl: true, state_ga: true,
    ut_ld: true, ut_py: true, ut_dnhdd: true
  };

  var STYLE_STATE = { color: '#0f766e', weight: 1.2, fillColor: '#14b8a6', fillOpacity: 0.25 };
  var STYLE_UT = { color: '#b45309', weight: 1.3, fillColor: '#f59e0b', fillOpacity: 0.34 };
  var STYLE_SELECTED = { color: '#991b1b', weight: 2.5, fillColor: '#f97316', fillOpacity: 0.5 };
  var STYLE_CORRECT = { color: '#14532d', weight: 2.5, fillColor: '#22c55e', fillOpacity: 0.65 };
  var STYLE_WRONG = { color: '#7f1d1d', weight: 2.5, fillColor: '#ef4444', fillOpacity: 0.65 };
  var STYLE_DISTRICT = { color: '#475569', weight: 1.0, fillColor: '#94a3b8', fillOpacity: 0.18 };
  var STYLE_RIVER = { color: '#0284c7', weight: 2.2, opacity: 0.85 };

  HML.statesLayer = {
    _map: null,
    _statesGroup: null,
    _utsGroup: null,
    _districtLayer: null,
    _riverLayer: null,
    _features: [],
    _layersById: {},
    _selectedLayer: null,
    _onSelect: null,
    _tapOverride: null,

    init: function (map, geojson, onSelect) {
      var self = this;
      this._map = map;
      this._onSelect = onSelect;
      this._features = Array.isArray(geojson.features) ? geojson.features : [];
      this._layersById = {};
      this._selectedLayer = null;

      this._statesGroup = L.layerGroup().addTo(map);
      this._utsGroup = L.layerGroup().addTo(map);

      this._features.forEach(function (feature) {
        var props = feature.properties || {};
        var isUT = props.type === 'ut';
        var baseStyle = isUT ? STYLE_UT : STYLE_STATE;
        var targetGroup = isUT ? self._utsGroup : self._statesGroup;

        var layer = L.geoJSON(feature, { style: function () { return baseStyle; } });
        layer.eachLayer(function (subLayer) {
          subLayer.on('click', function () { self._handleTap(props.id); });
        });
        layer.addTo(targetGroup);

        if (SMALL_IDS[props.id] && props.coordinates) {
          var marker = L.circleMarker([props.coordinates.lat, props.coordinates.lon], {
            radius: 16,
            color: isUT ? '#b45309' : '#0f766e',
            weight: 1.2,
            fillColor: isUT ? '#f59e0b' : '#14b8a6',
            fillOpacity: 0.22
          });
          marker.on('click', function () { self._handleTap(props.id); });
          marker.addTo(targetGroup);
        }

        self._layersById[props.id] = { feature: feature, layer: layer, baseStyle: baseStyle };
      });

      return this._features.length;
    },

    _handleTap: function (id) {
      if (typeof this._tapOverride === 'function') {
        var entry = this._layersById[id];
        if (entry) this._tapOverride(entry.feature.properties);
        return;
      }
      this.selectById(id, false);
    },

    setTapOverride: function (fn) {
      this._tapOverride = fn;
    },

    resetStyles: function () {
      var self = this;
      Object.keys(this._layersById).forEach(function (id) {
        var entry = self._layersById[id];
        entry.layer.setStyle(entry.baseStyle);
      });
      this._selectedLayer = null;
    },

    highlightQuiz: function (correctId, wrongId) {
      this.resetStyles();
      if (wrongId && this._layersById[wrongId]) {
        this._layersById[wrongId].layer.setStyle(STYLE_WRONG);
        this._layersById[wrongId].layer.bringToFront();
      }
      if (correctId && this._layersById[correctId]) {
        this._layersById[correctId].layer.setStyle(STYLE_CORRECT);
        this._layersById[correctId].layer.bringToFront();
      }
    },

    selectById: function (id, shouldZoom) {
      var entry = this._layersById[id];
      if (!entry) return;
      this.resetStyles();
      entry.layer.setStyle(STYLE_SELECTED);
      entry.layer.bringToFront();
      this._selectedLayer = entry;

      if (shouldZoom && this._map) {
        var bounds = entry.layer.getBounds();
        if (bounds && bounds.isValid()) {
          this._map.fitBounds(bounds, { padding: [30, 30], maxZoom: 7 });
        }
      }
      if (typeof this._onSelect === 'function') {
        this._onSelect(entry.feature.properties);
      }
    },

    getPropsById: function (id) {
      return this._layersById[id] ? this._layersById[id].feature.properties : null;
    },

    setGroupVisible: function (groupName, visible) {
      if (!this._map) return;
      var group = groupName === 'ut' ? this._utsGroup : this._statesGroup;
      if (!group) return;
      if (visible) {
        if (!this._map.hasLayer(group)) this._map.addLayer(group);
      } else {
        if (this._map.hasLayer(group)) this._map.removeLayer(group);
      }
    },

    clearDistricts: function () {
      if (this._districtLayer && this._map) {
        this._map.removeLayer(this._districtLayer);
        this._districtLayer = null;
      }
    },

    showDistricts: function (stateId, onDistrictCount) {
      var self = this;
      this.clearDistricts();
      return HML.data.loadJSON('data/districts/by_state/' + stateId + '.geojson')
        .then(function (geojson) {
          self._districtLayer = L.geoJSON(geojson, {
            style: function () { return STYLE_DISTRICT; },
            onEachFeature: function (feature, layer) {
              var p = feature.properties || {};
              layer.bindPopup(
                '<strong>' + (p.name_en || 'District') + '</strong><br>' +
                '<small>Census 2011 · DataMeet (CC BY 4.0)</small>'
              );
            }
          }).addTo(self._map);

          var bounds = self._districtLayer.getBounds();
          if (bounds && bounds.isValid()) {
            self._map.fitBounds(bounds, { padding: [24, 24], maxZoom: 8 });
          }
          if (typeof onDistrictCount === 'function') {
            onDistrictCount((geojson.features || []).length);
          }
        });
    },

    setRiversVisible: function (visible) {
      var self = this;
      if (!this._map) return Promise.resolve();
      if (!visible) {
        if (this._riverLayer && this._map.hasLayer(this._riverLayer)) {
          this._map.removeLayer(this._riverLayer);
        }
        return Promise.resolve();
      }
      if (this._riverLayer) {
        if (!this._map.hasLayer(this._riverLayer)) this._map.addLayer(this._riverLayer);
        return Promise.resolve();
      }
      return HML.data.loadJSON('data/rivers/india_rivers.geojson').then(function (geojson) {
        self._riverLayer = L.geoJSON(geojson, {
          style: function () { return STYLE_RIVER; },
          onEachFeature: function (feature, layer) {
            var p = feature.properties || {};
            layer.bindPopup(
              '<strong>' + (p.name_hi || '') + ' (' + (p.name_en || '') + ')</strong><br>' +
              (p.description || '') + '<br><small>स्रोत: Natural Earth (CC0)</small>'
            );
          }
        }).addTo(self._map);
      });
    },

    search: function (query) {
      var q = (query || '').trim().toLowerCase();
      if (!q) return [];
      return this._features
        .map(function (f) { return f.properties; })
        .filter(function (p) {
          return (p.name_hi && p.name_hi.toLowerCase().indexOf(q) !== -1) ||
                 (p.name_en && p.name_en.toLowerCase().indexOf(q) !== -1) ||
                 (p.capital_hi && p.capital_hi.toLowerCase().indexOf(q) !== -1) ||
                 (p.capital_en && p.capital_en.toLowerCase().indexOf(q) !== -1);
        })
        .slice(0, 10);
    }
  };
})(window);
