// GISPage.jsx
import React, { useEffect, useRef, useState } from 'react';
import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import { OSM, TileWMS } from 'ol/source';
import Overlay from 'ol/Overlay';
import { fromLonLat } from 'ol/proj';

const layersConfig = [
  {
    id: 'layer1',
    name: 'Layer 1',
    layerName: 'topp:states', // Change to your WMS layer name
  },
  {
    id: 'layer2',
    name: 'Layer 2',
    layerName: 'topp:roads', // Change to your WMS layer name
  }
];

const GISPage = () => {
  const mapRef = useRef();
  const popupRef = useRef();
  const [map, setMap] = useState(null);
  const [popup, setPopup] = useState(null);
  const [layerStates, setLayerStates] = useState({});

  useEffect(() => {
    const initialMap = new Map({
      target: mapRef.current,
      layers: [
        new TileLayer({
          source: new OSM(),
        }),
      ],
      view: new View({
        center: fromLonLat([78.9629, 20.5937]), // Center on India
        zoom: 4,
      }),
    });

    // Create popup overlay
    const overlay = new Overlay({
      element: popupRef.current,
      positioning: 'bottom-center',
      stopEvent: false,
      offset: [0, -10],
    });

    initialMap.addOverlay(overlay);

    // Handle click to get feature info from WMS
    initialMap.on('singleclick', function (evt) {
      let view = initialMap.getView();
      let viewResolution = view.getResolution();

      Object.values(layerStates).forEach(layer => {
        if (layer.visible) {
          const url = layer.source.getFeatureInfoUrl(
            evt.coordinate,
            viewResolution,
            'EPSG:3857',
            { INFO_FORMAT: 'text/html' }
          );

          if (url) {
            fetch(url)
              .then(res => res.text())
              .then(html => {
                popupRef.current.innerHTML = html;
                overlay.setPosition(evt.coordinate);
              });
          }
        }
      });
    });

    setPopup(overlay);
    setMap(initialMap);
  }, []);

  const handleLayerToggle = (id, checked) => {
    if (!map) return;

    let existingLayer = layerStates[id];

    if (checked && !existingLayer) {
      const config = layersConfig.find(l => l.id === id);
      const source = new TileWMS({
        url: 'https://ahocevar.com/geoserver/wms', // Replace with your WMS URL
        params: {
          LAYERS: config.layerName,
          TILED: true,
        },
        serverType: 'geoserver',
        transition: 0,
      });

      const layer = new TileLayer({ source });
      layer.set('id', id);
      map.addLayer(layer);

      setLayerStates(prev => ({
        ...prev,
        [id]: { layer, source, visible: true }
      }));
    } else if (!checked && existingLayer) {
      map.removeLayer(existingLayer.layer);
      setLayerStates(prev => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });
    }
  };

return (
  <div>
    <h2>React + OpenLayers WMS Toggle with Popup</h2>
    <div style={{ display: 'flex' }}>
      <div style={{ width: '200px' }}>
        <h4>Layers:</h4>
        {layersConfig.map(layer => (
          <div key={layer.id}>
            <label>
              <input
                type="checkbox"
                onChange={(e) => handleLayerToggle(layer.id, e.target.checked)}
              />
              {layer.name}
            </label>
          </div>
        ))}
      </div>

      {/* Map container - only ONE div with ref */}
      <div style={{ position: 'relative', flexGrow: 1 }}>
        <div
          ref={mapRef}
          style={{ height: '500px', width: '100%' }}
        ></div>

        {/* Popup container absolutely positioned OVER the map */}
        <div
          ref={popupRef}
          style={{
            position: 'absolute',
            backgroundColor: 'white',
            border: '1px solid black',
            padding: '5px',
            bottom: '30px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            minWidth: '150px',
            display: 'none' // initially hidden
          }}
        ></div>
      </div>
    </div>
  </div>
);

};

export default GISPage;
