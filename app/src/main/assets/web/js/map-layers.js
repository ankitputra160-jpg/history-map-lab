/* Renders the 36 States & UTs GeoJSON layers, tap targets for small UTs, and search. */
(function (global) {
  'use strict';
  var HML = (global.HML = global.HML || {});

  var SMALL_IDS = {
    ut_ch: true,
    ut_dl: true,
    state_ga: true,
    ut_ld: true,
    ut_py: true,
    ut_dnhdd: true
  };

  var STYLE_STATE = {
    color: '#0f766e',
    weight: 1.2,
    fillColor: '#14b8a6',
    fillOpacity: 0.28
  };

  var STYLE_UT = {
    color: '#b45309',
    weight: 1.3,
    fillColor: '#f59e0b',
    fillOpacity: 0.35
  };

  var STYLE_SELECTED = {
    color: '#991b1b',
    weight: 2.5,
    fillColor: '#f97316',
    fillOpacity: 0.55
  };

  HML.statesLayer = {
    _map: null,
    _statesGroup: null,
    _utsGroup: null,
    _features: [],
    _layersById: {},
    _selectedLayer: null,
    _onSelect: null,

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

        var layer = L.geoJSON(feature, {
          style: function () { return baseStyle; }
        });

        layer.eachLayer(function (subLayer) {
          subLayer.on('click', function () {
            self.selectById(props.id, false);
          });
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
          marker.on('click', function () {
            self.selectById(props.id, false);
          });
          marker.addTo(targetGroup);
        }

        self._layersById[props.id] = {
          feature: feature,
          layer: layer,
          baseStyle: baseStyle
        };
      });

      return this._features.length;
    },

    selectById: function (id, shouldZoom) {
      var entry = this._layersById[id];
      if (!entry) return;

      if (this._selectedLayer) {
        this._selectedLayer.layer.setStyle(this._selectedLayer.baseStyle);
      }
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
