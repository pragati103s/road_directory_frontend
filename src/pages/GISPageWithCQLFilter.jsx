import React, { useEffect, useRef, useState } from 'react';
import 'ol/ol.css';
import { Map, View } from 'ol';
import { fromLonLat } from 'ol/proj';
import TileLayer from 'ol/layer/Tile';
import TileWMS from 'ol/source/TileWMS';
import OSM from 'ol/source/OSM';
import Overlay from 'ol/Overlay';

import Header from '../components/Header'
import Footer from '../components/Footer'
import DynamicDropdowns from '../components/DynamicDropdowns';

import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import GeoJSON from 'ol/format/GeoJSON';

const AllRoadMapWithFilters = () => {
  const mapRef = useRef(null);
  const popupRef = useRef(null);
  const mapObject = useRef(null);
  const overlayRef = useRef(null);
  const layersStateRef = useRef({});
  const [layersState, setLayersState] = useState({});
  const [popupContent, setPopupContent] = useState(null);
  const [popupVisible, setPopupVisible] = useState(false);
// 1. State to manage which tab is active
  const [activeTab, setActiveTab] = useState("layers");
  // 🚦 Road categories with CQL filter (existing road layers)
  const roadCategories = [
    { id: 'ALL_ROADS', label: 'All Roads', cql: '' },  // No CQL filter
    { id: 'NH', label: 'NH', cql: "cat='NH'" },
    { id: 'SH', label: 'SH', cql: "cat='SH'" },
    { id: 'MD', label: 'MD', cql: "cat='MD'" },
    { id: 'VR', label: 'VR', cql: "cat='VR'" },
    { id: 'OD', label: 'OD', cql: "cat='OD'" },
   
  ];

  // 🌍 Additional Layers (e.g., satellite, terrain, etc.)
  const additionalLayers = [
    { id: 'satellite', label: 'Satellite Imagery', layerUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}' },
    { id: 'terrain', label: 'Terrain', layerUrl: 'https://a.tile.opentopomap.org/{z}/{x}/{y}.png' },
    { id: 'osm', label: 'OpenStreetMap', layerUrl: 'https://{a-c}.tile.openstreetmap.org/{z}/{x}/{y}.png' },
  ];

  // WMS Layers (dynamically addable)
  const wmsLayers = [
    // { id: 'wmsLayer1', label: 'WMS Layer 1', url: 'http://192.168.100.60:8086/geoserver/pwd_master/wms?', layers: 'pwd_master:vw_rd_master_with_dist_details', cqlFilter: "" },
    // { id: 'wmsLayer2', label: 'WMS Layer 2', url: 'http://192.168.100.60:8086/geoserver/pwd_master/wms?', layers: 'layer2', cqlFilter: "" },
    { id: 'wmsLayer1', label: 'WMS Layer 1', url: 'http://14.139.43.117/geoserver/wms?', layers: 'pwd_master:vw_rd_master_with_dist_details', cqlFilter: "" },
    { id: 'wmsLayer2', label: 'WMS Layer 2', url: 'http://14.139.43.117/geoserver/wms?', layers: 'layer2', cqlFilter: "" },
    // Add more WMS layers as needed
  ];

 // 🗺️ Initialize map
  useEffect(() => {
    const baseLayer = new TileLayer({ source: new OSM() });

    const map = new Map({
      target: mapRef.current,
      layers: [baseLayer],
      view: new View({
        center: fromLonLat([80.95529, 27.19902]),
        zoom: 7.3,
      }),
    });

    // 📍 Popup overlay setup
    const overlay = new Overlay({
      element: popupRef.current,
      autoPan: false, // Don't move map on popup
    });
    map.addOverlay(overlay);
    overlayRef.current = overlay;

    mapObject.current = map;

    // 🔍 Click handler for GetFeatureInfo
    map.on('singleclick', (evt) => {
      const activeLayers = Object.values(layersStateRef.current);
      if (activeLayers.length === 0) {
        setPopupVisible(false);
        overlay.setPosition(undefined);
        return;
      }

      const layer = activeLayers[0]; // Handle first visible layer
      const source = layer.getSource();
      const viewResolution = map.getView().getResolution();

      const url = source.getFeatureInfoUrl(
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
            if (data.features?.length > 0) {
              const props = data.features[0].properties;
              setPopupContent(props);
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
      }
    });

    return () => {
      map.setTarget(null);
    };
  }, []);

  // 🔁 Add/Remove layers (filtered road, additional, or WMS layers)
const toggleLayer = (layerId, cqlFilter, layerUrl, wmsParams, shouldAdd, force = false) => {
  if (!mapObject.current) return;

  const existingLayer = layersState[layerId];

  if (shouldAdd) {
    if (!existingLayer || force) {
      const layer = new TileLayer({
        source: layerUrl
          ? new OSM({ url: layerUrl })
          : new TileWMS({
              url: wmsParams?.url || 'http://14.139.43.117/geoserver/wms?',
              params: {
                LAYERS: wmsParams?.layers || 'pwd_master:vw_rd_master_with_dist_details',
                TILED: true,
                CQL_FILTER: cqlFilter || '',
              },
              serverType: 'geoserver',
              transition: 0,
            }),
      });

      mapObject.current.addLayer(layer);

      if (layer.getSource() && layer.getSource().updateParams) {
        layer.getSource().updateParams({ _refresh: Date.now() });
      }

      const updated = { ...layersState, [layerId]: layer };
      setLayersState(updated);
      layersStateRef.current = updated;
    }
  } else {
    if (existingLayer) {
      mapObject.current.removeLayer(existingLayer);
      const updated = { ...layersState };
      delete updated[layerId];
      setLayersState(updated);
      layersStateRef.current = updated;
    }
  }
};
  
// Handler to receive filter changes from dropdowns
const handleDropdownFilterChange = (filterObj) => {
  const activeLayerId = Object.keys(layersState)[0];
  if (!activeLayerId) return;

  const roadCat = roadCategories.find(r => r.id === activeLayerId);
  const wmsLayer = wmsLayers.find(w => w.id === activeLayerId);

  let baseCql = '';
  let wmsParams = null;
  let layerUrl = '';

  if (roadCat) baseCql = roadCat.cql;
  if (wmsLayer) wmsParams = { url: wmsLayer.url, layers: wmsLayer.layers };

  const dropdownCql = `${filterObj.field}='${filterObj.value}'`;
  const combinedCql = [baseCql, dropdownCql].filter(Boolean).join(' AND ');
  console.log('Combined CQL:', combinedCql);

  // Remove the layer first (sync)
  const existingLayer = layersState[activeLayerId];
  if (existingLayer) {
    mapObject.current.removeLayer(existingLayer);
    const updated = { ...layersState };
    delete updated[activeLayerId];
    setLayersState(updated);
    layersStateRef.current = updated;
  }

  // Now force add the layer with the new filter
  toggleLayer(
    activeLayerId,
    combinedCql,
    layerUrl,
    wmsParams,
    true,
    true // force add
  );
};

  // 📋 Popup content in table
  const renderPopup = () => {
    if (!popupContent) return null;

    return (
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '13px',
        }}
      >
        <thead>
          <tr>
            <th style={{ border: '1px solid #ddd', padding: '6px', background: '#eee' }}>Key</th>
            <th style={{ border: '1px solid #ddd', padding: '6px', background: '#eee' }}>Value</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(popupContent).map(([key, value]) => (
            <tr key={key}>
              <td style={{ border: '1px solid #ddd', padding: '6px' }}><strong>{key}</strong></td>
              <td style={{ border: '1px solid #ddd', padding: '6px' }}>{value?.toString() || 'N/A'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

   // 2. Handler to set the active tab
  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };



  return (
    <>
    <Header></Header>
    <div style={{ display: 'flex', height: '850px' }}>
      {/* 🔲 Sidebar with Checkboxes */}
      <div
        style={{
          width: '350px',
          background: '#f4f4f4',
          borderRight: '1px solid #ccc',
          padding: '16px',
          boxSizing: 'border-box',
        }}
      >
         {/* Tabs */}
      {/* <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px", background: "White" }}>
        <button
          onClick={() => handleTabClick("layers")}
          style={{ padding: "8px", width: "33%", background: activeTab === "layers" ? "#ccc" : "transparent" }}
        >
          Layers
        </button>
        <button
          onClick={() => handleTabClick("dropdowns")}
          style={{ padding: "8px", width: "33%", background: activeTab === "dropdowns" ? "#ccc" : "transparent" }}
        >
          Dropdowns
        </button>
        <button
          onClick={() => handleTabClick("summary")}
          style={{ padding: "8px", width: "33%", background: activeTab === "summary" ? "#ccc" : "transparent" }}
        >
          Summary
        </button>
      </div> */}

      {/* Tab Content */}
      {activeTab === "layers" && (
        <div className='bg-white p-2'>
                {/* Additional Layers */}
        {/* <h3> Base Maps 🌍</h3>
        {additionalLayers.map(({ id, label, layerUrl }) => (
          <label key={id} style={{ display: 'block', marginBottom: '2px' }}>
            <input
              type="checkbox"
              checked={!!layersState[id]}
              onChange={(e) => {
                toggleLayer(id, '', layerUrl, null, e.target.checked);
              }}
              style={{ marginRight: '6px' }}
            />
            {label}
          </label>
        ))} */}

        <h3> Road Categories 🗂️</h3>
        {roadCategories.map(({ id, label, cql }) => (
          <label key={id} style={{ display: 'block', marginBottom: '2px' }}>
            <input
              type="checkbox"
              checked={!!layersState[id]}
              onChange={(e) => {
                toggleLayer(id, cql, '', null, e.target.checked);
              }}
              style={{ marginRight: '6px' }}
            />
            {label}
          </label>
        ))}
        <DynamicDropdowns  onFilterChange={handleDropdownFilterChange}/>

  

        {/* WMS Layers */}
        {/* <h3> WMS Layers 🌐</h3>
        {wmsLayers.map(({ id, label, url, layers, cqlFilter }) => (
          <label key={id} style={{ display: 'block', marginBottom: '12px' }}>
            <input
              type="checkbox"
              checked={!!layersState[id]}
              onChange={(e) => {
                toggleLayer(id, cqlFilter, '', { url, layers }, e.target.checked);
              }}
              style={{ marginRight: '6px' }}
            />
            {label}
          </label>
        ))}     */}

       </div>

      )}



      {/* {activeTab === "dropdowns" && (
          <DynamicDropdowns  onFilterChange={handleDropdownFilterChange}/>
      )} */}

     


      </div>



      {/* 🗺️ Map Panel */}
      <div style={{ flexGrow: 1, position: 'relative' }}>
         {/*road summary ----------------------------------------------------------------------- */}
        <div className='bg-white p-3' style={{  position: 'absolute', zIndex: 1000, top: 10, right: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.3)', borderRadius: '5px', border: '1px solid #ccc', userSelect: 'text' }}>
          <h3 className='font-extrabold mb-2'>Number of Roads in UP</h3>
          <table class="border-collapse border border-gray-400 p-2 w-30">
            <thead>
              <tr>
                <th class="border border-gray-300 px-3 py-1 text-left">Category</th>
                <th class="border border-gray-300 px-3 py-1 text-left">No</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="border border-gray-300 px-3 py-1 font-bold">NH</td>
                <td class="border border-gray-300 px-3 py-1">88</td>
              </tr>
              <tr>
                <td class="border border-gray-300 px-3 py-1 font-bold">SH</td>
                <td class="border border-gray-300 px-3 py-1">142</td>
              </tr>
              <tr>
                <td class="border border-gray-300 px-3 py-1 font-bold">MD</td>
                <td class="border border-gray-300 px-3 py-1">183</td>
              </tr>
              <tr>
                <td class="border border-gray-300 px-3 py-1 font-bold">OD</td>
                <td class="border border-gray-300 px-3 py-1">6100</td>
              </tr>
              <tr>
                <td class="border border-gray-300 px-3 py-1 font-bold">VR</td>
                <td class="border border-gray-300 px-3 py-1">106681</td>
              </tr>
            </tbody>
          </table>
        </div>
     {/*end of road summary ----------------------------------------------------------------------- */}

        <div ref={mapRef} style={{ width: '100%', height: '850px' }} />

        {/* 📌 Popup Box */}
        <div
          ref={popupRef}
          style={{
            position: 'absolute',
            backgroundColor: 'white',
            boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
            padding: '10px',
            borderRadius: '5px',
            border: '1px solid #ccc',
            display: popupVisible ? 'block' : 'none',
            minWidth: '200px',
            maxWidth: '300px',
            zIndex: 1000,
            userSelect: 'text',
          }}
        >
          {renderPopup()}
        </div>
      </div>
    </div>
    <Footer></Footer>

    </>
  );
};

export default AllRoadMapWithFilters;
