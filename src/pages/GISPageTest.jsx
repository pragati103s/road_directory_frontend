import React, { useEffect, useRef, useState } from 'react';
import 'ol/ol.css';
import { Map, View } from 'ol';
import { fromLonLat } from 'ol/proj';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import TileWMS from 'ol/source/TileWMS';

const WmsOnClickMap = () => {
  const mapRef = useRef(null);  //for map initialization
  const mapObject = useRef(null);
  const [layersState, setLayersState] = useState({}); // Track active layers

  // 👇 Define all WMS layers you want to toggle
  const wmsLayersConfig = [
    {
      id: 'district_roads',
      label: 'NH',
      layerName: 'pwd_master:rd_10m_points_nh',
    },
    {
      id: 'tehsil_boundaries',
      label: 'SH',
      layerName: 'pwd_master:rd_10m_points_sh',
    },
    {
      id: 'village_roads',
      label: 'Village Roads',
      layerName: 'pwd_master:village_roads_master',
    },
  ];

  useEffect(() => {
    const baseMap = new Map({
      target: mapRef.current,
      layers: [
        new TileLayer({
          source: new OSM(),
        }),
      ],
      view: new View({
        center: fromLonLat([82.7129, 26.0902]),
        zoom: 6,
      }),
    });

    mapObject.current = baseMap;

    return () => baseMap.setTarget(null);
  }, []);

  const toggleLayer = (layerId, layerName) => {
    if (!mapObject.current) return;

    const existingLayer = layersState[layerId];

    if (existingLayer) {
      // ❌ Remove the layer
      mapObject.current.removeLayer(existingLayer);
      const newState = { ...layersState };
      delete newState[layerId];
      setLayersState(newState);
    } else {
      // ✅ Add the layer
      const newLayer = new TileLayer({
        source: new TileWMS({
          url: 'http://192.168.100.60:8086/geoserver/pwd_master/wms?',
          params: {
            LAYERS: layerName,
            TILED: true,
          },
          serverType: 'geoserver',
          transition: 0,
        }),
        opacity: 0.6,
      });

      mapObject.current.addLayer(newLayer);
      setLayersState((prev) => ({ ...prev, [layerId]: newLayer }));
    }
  };

  return (
    <div>
      <h2>🗺️ Toggle WMS Layers</h2>
      <div style={{ marginBottom: '10px' }}>
        {wmsLayersConfig.map(({ id, label, layerName }) => (
          <button
            key={id}
            onClick={() => toggleLayer(id, layerName)}
            style={{
              marginRight: '10px',
              backgroundColor: layersState[id] ? '#4CAF50' : '#f44336',
              color: 'white',
              border: 'none',
              padding: '6px 10px',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            {layersState[id] ? `Remove ${label}` : `Add ${label}`}
          </button>
        ))}
      </div>

      <div
        ref={mapRef}
        style={{ width: '100%', height: '500px', border: '1px solid #ccc' }}
      />
    </div>
  );
};

export default WmsOnClickMap;
