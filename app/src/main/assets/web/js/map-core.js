/* Creates the Leaflet map. Stage 2A: no base map and no data layers on purpose. */
(function (global) {
  'use strict';
  var HML = (global.HML = global.HML || {});

  HML.mapCore = {
    // Initial camera and bounds around India (a view position, not geographical data).
    INITIAL_CENTER: [22.5, 80.0],
    INITIAL_ZOOM: 4,
    INDIA_BOUNDS: [[5.0, 65.0], [38.5, 100.0]],

    resetView: function (map) {
      map.setView(this.INITIAL_CENTER, this.INITIAL_ZOOM);
    },

    create: function (elementId) {
      var self = this;
      var map = L.map(elementId, {
        zoomControl: true,
        minZoom: 3,
        maxZoom: 12,
        maxBounds: this.INDIA_BOUNDS,
        maxBoundsViscosity: 0.8,
        preferCanvas: true,
        worldCopyJump: false
      });
      map.attributionControl.setPrefix('Leaflet');
      L.control.scale({ imperial: false }).addTo(map);

      var ResetControl = L.Control.extend({
        options: { position: 'topleft' },
        onAdd: function () {
          var btn = L.DomUtil.create('button', 'leaflet-reset-btn');
          btn.type = 'button';
          btn.title = 'भारत पर वापस जाएँ';
          btn.setAttribute('aria-label', 'भारत पर वापस जाएँ');
          btn.textContent = 'भारत';
          L.DomEvent.disableClickPropagation(btn);
          L.DomEvent.on(btn, 'click', function () {
            self.resetView(map);
          });
          return btn;
        }
      });
      map.addControl(new ResetControl());

      this.resetView(map);
      return map;
    }
  };
})(window);
