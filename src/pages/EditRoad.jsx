import React, { useEffect, useRef, useState } from "react";
import Header from "../components/Header";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import OSM from "ol/source/OSM";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import GeoJSON from "ol/format/GeoJSON";
import { Modify } from "ol/interaction";
import { fromLonLat } from "ol/proj";

import { Style, Stroke } from "ol/style"; // Make sure you import this

export default function EditRoad() {

  const mapRef = useRef();
  const [mapObject, setMapObject] = useState(null);
  const [roadIds, setRoadIds] = useState([]);
  const [selectedRoadId, setSelectedRoadId] = useState("");
  const [vectorLayer, setVectorLayer] = useState(null);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [editing, setEditing] = useState(false);
  const [originalGeometry, setOriginalGeometry] = useState(null);
  const modifyRef = useRef(null);

useEffect(() => {
  const baseLayer = new TileLayer({ source: new OSM() });
  const map = new Map({
    target: mapRef.current,
    layers: [baseLayer],
    view: new View({
      center: fromLonLat([80.7129, 27.6902]),
      zoom: 6,
    }),
  });
  setMapObject(map);
  return () => map.setTarget(null);
}, []);


useEffect(() => {
  fetch("http://localhost:3000/api/getRoad/road-ids")
    .then(res => res.json())
    .then(data => 
        {
            // console.log("Road IDs:", data);
            
            setRoadIds(data)
        });
}, []);

async function loadRoadFeature(road_id) {
  if (!mapObject) return;
  // Remove previous vector layer
  if (vectorLayer) mapObject.removeLayer(vectorLayer);

  const res = await fetch(`http://localhost:3000/api/getRoad/road-geojson/${road_id}`);
  const geojson = await res.json();
  console.log("Loaded GeoJSON:", geojson);
  
  const format = new GeoJSON();
  const feature = format.readFeature(geojson, { featureProjection: "EPSG:3857" });

  // 🎨 Custom style for the road feature
  const roadStyle = new Style({
    stroke: new Stroke({
      color: "#ff0000",  // red color
      width: 1,          // thickness of the road line
    }),
  });
    feature.setStyle(roadStyle);
  const source = new VectorSource({ features: [feature] });
  const vLayer = new VectorLayer({ source });
  mapObject.addLayer(vLayer);

    // 📍 Fit the map view to the feature geometry
  const extent = feature.getGeometry().getExtent();
  mapObject.getView().fit(extent);

  setVectorLayer(vLayer);
  setSelectedFeature(feature);
  setEditing(false);
}

function startEditing() {
  if (!selectedFeature || !mapObject) return;
  setEditing(true);
  setOriginalGeometry(selectedFeature.getGeometry().clone());

  const modify = new Modify({ source: vectorLayer.getSource() });
  mapObject.addInteraction(modify);
  modifyRef.current = modify;
}

function cancelEdit() {
  if (selectedFeature && originalGeometry) {
    selectedFeature.setGeometry(originalGeometry);
  }
  setEditing(false);
  if (modifyRef.current) mapObject.removeInteraction(modifyRef.current);
}

async function saveEdit() {
  if (!selectedFeature) return;
  const geojson = new GeoJSON().writeFeatureObject(selectedFeature, { featureProjection: "EPSG:3857", dataProjection: "EPSG:4326" });
  await fetch('http://localhost:3000/api/getRoad/update-road', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      road_id: selectedRoadId,
      geometry: geojson.geometry,
      edited_by: "username", // set from auth/session
      edited_at: new Date().toISOString(),
    }),
  });
  setEditing(false);
  if (modifyRef.current) mapObject.removeInteraction(modifyRef.current);
  alert("Road updated!");
}

  return (
    <>
    <Header />
    <div>
        <div>
        <select value={selectedRoadId} onChange={e => {
          setSelectedRoadId(e.target.value);
          loadRoadFeature(e.target.value);
        }}>
          <option value="">Select Road ID</option>
          {roadIds.map(id => <option key={id} value={id}>{id}</option>)}
        </select>
        <button onClick={startEditing} disabled={!selectedFeature || editing}>Edit</button>
        {editing && (
          <>
            <button onClick={saveEdit}>Save</button>
            <button onClick={cancelEdit}>Cancel</button>
          </>
        )}
      </div> 
      <div ref={mapRef} style={{ width: "100%", height: "800px" }} />
       
    </div>
   
    </>
  );
}