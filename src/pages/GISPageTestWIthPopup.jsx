import React, { useEffect, useRef, useState } from 'react';
import 'ol/ol.css';
import { Map, View } from 'ol';
import { fromLonLat } from 'ol/proj';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import TileWMS from 'ol/source/TileWMS';
import Overlay from 'ol/Overlay';

const WmsOnClickMap = () => {
  const mapRef = useRef(null);
  const mapObject = useRef(null);
  const popupRef = useRef(null);
  const overlayRef = useRef(null);
  const layersStateRef = useRef({}); // 👈🏽 To access latest layers inside map click
  const [layersState, setLayersState] = useState({});
  const [popupContent, setPopupContent] = useState(null);
  const [popupVisible, setPopupVisible] = useState(false);
  const [popupCoord, setPopupCoord] = useState(null);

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
      layerName: 'pwd_master:district_viw_road_master',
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

    // 🟡 Setup popup overlay
    const overlay = new Overlay({
      element: popupRef.current,
      autoPan: true,
      autoPanAnimation: { duration: 250 },
    });
    baseMap.addOverlay(overlay);
    overlayRef.current = overlay;

    mapObject.current = baseMap;

    // 🟡 Add click handler
    baseMap.on('singleclick', (evt) => {
      const layers = Object.values(layersStateRef.current); // 🔁 get latest layers
      if (layers.length === 0) {
        setPopupVisible(false);
        overlay.setPosition(undefined);
        return;
      }

      const activeLayer = layers[0];
      const wmsSource = activeLayer.getSource();
      const viewResolution = baseMap.getView().getResolution();

      const url = wmsSource.getFeatureInfoUrl(
        evt.coordinate,
        viewResolution,
        'EPSG:3857',
        {
          INFO_FORMAT: 'application/json',
        }
      );

      if (url) {
        fetch(url)
          .then((res) => res.json())
          .then((data) => {
            if (data.features && data.features.length > 0) {
              const props = data.features[0].properties;
              setPopupContent(props);
              setPopupCoord(evt.coordinate);
              setPopupVisible(true);
              overlay.setPosition(evt.coordinate);
            } else {
              setPopupVisible(false);
              overlay.setPosition(undefined);
            }
          })
          .catch(() => {
            setPopupVisible(false);
            overlay.setPosition(undefined);
          });
      } else {
        setPopupVisible(false);
        overlay.setPosition(undefined);
      }
    });

    return () => baseMap.setTarget(null);
  }, []);

  // 🟢 Toggle WMS Layer on/off
  const toggleLayer = (layerId, layerName) => {
    if (!mapObject.current) return;

    const existingLayer = layersState[layerId];

    if (existingLayer) {
      mapObject.current.removeLayer(existingLayer);
      const newState = { ...layersState };
      delete newState[layerId];
      setLayersState(newState);
      layersStateRef.current = newState;
    } else {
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
        // opacity: 0.6,
      });

      mapObject.current.addLayer(newLayer);
      const updated = { ...layersState, [layerId]: newLayer };
      setLayersState(updated);
      layersStateRef.current = updated;
    }
  };

  const renderPopupContent = () => {
    if (!popupContent) return null;

    return (
      <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
  <table
    style={{
      width: '100%',
      borderCollapse: 'collapse',
      
      fontSize: '14px',
    }}
  >
    {/* <thead>
      <tr>
        <th style={{ border: '1px solid #ddd', padding: '6px', backgroundColor: '#f0f0f0', textAlign: 'left' }}>Key</th>
        <th style={{ border: '1px solid #ddd', padding: '6px', backgroundColor: '#f0f0f0', textAlign: 'left' }}>Value</th>
      </tr>
    </thead> */}
    <tbody>
      {Object.entries(popupContent).map(([key, value]) => (
        <tr key={key}>
          <td style={{ border: '1px solid #ddd', padding: '6px', backgroundColor: '#f0f0f0' }}><strong>{key}</strong></td>
          <td style={{ border: '1px solid #ddd', padding: '6px' }}>{value?.toString() || 'N/A'}</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

    );
  };

  return (
    <div style={{ position: 'relative' }}>
      <h2>🗺️ Toggle WMS Layers with Popup</h2>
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
        style={{ width: '100%', height: '800px', border: '1px solid #ccc' }}
      />

      {/* 📌 Popup container */}
      <div
        ref={popupRef}
        style={{
          position: 'absolute',
          backgroundColor: 'white',
          boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
          padding: '10px',
          borderRadius: '4px',
          border: '1px solid black',
          display: popupVisible ? 'block' : 'none',
          minWidth: '300px',
          maxWidth: '300px',
          pointerEvents: 'auto',
          zIndex: 1000,
          userSelect: 'text',
        }}
      >
        {renderPopupContent()}
      </div>
    </div>
  );
};

export default WmsOnClickMap;
