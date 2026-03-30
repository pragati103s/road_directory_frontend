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
import TileWMS from 'ol/source/TileWMS';
import { Style, Stroke } from "ol/style"; // Make sure you import this
import Footer from "../components/Footer";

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

   // WMS base layer
    const wmsLayer = new TileLayer({
      source: new TileWMS({
        url: "http://14.139.43.117/geoserver/wms?",
        params: {
          LAYERS: "pwd_master:vw_rd_master_with_dist_details",
          TILED: true,
        },
        serverType: "geoserver",
      }),
    }); 


  const baseLayer = new TileLayer({ source: new OSM() });
  const map = new Map({
    target: mapRef.current,
    layers: [baseLayer, wmsLayer],
    view: new View({
      center: fromLonLat([80.95529, 27.19902]),
      zoom: 7.2,
    }),
  });
  setMapObject(map);
  return () => map.setTarget(null);
}, []);


useEffect(() => {
  fetch("http://14.139.43.117/pwd_backend/api/getRoad/road-ids")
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

  const res = await fetch(`http://14.139.43.117/pwd_backend/api/getRoad/road-geojson/${road_id}`);
  const geojson = await res.json();
  console.log("Loaded GeoJSON:", geojson);
  
  const format = new GeoJSON();
  const feature = format.readFeature(geojson, { featureProjection: "EPSG:3857" });

  // 🎨 Custom style for the road feature
  const roadStyle = new Style({
    stroke: new Stroke({
      color: "#ff0000",  // red color
      width: 2,          // thickness of the road line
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
  await fetch('http://14.139.43.117/pwd_backend/api/getRoad/update-road', {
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
        <select className="m-2 p-2 rounded text-white bg-purple-600" value={selectedRoadId} onChange={e => {
          setSelectedRoadId(e.target.value);
          loadRoadFeature(e.target.value);
        }}>
          <option value="">Select Road ID</option>
          {roadIds.map(id => <option key={id} value={id}>{id}</option>)}
        </select>
        <button className="m-2 p-2 rounded text-white bg-blue-600" onClick={startEditing} disabled={!selectedFeature || editing}>Edit</button>
        {editing && (
          <>
            <button className="m-2 p-2 rounded text-white bg-green-600" onClick={saveEdit}>Save</button>
            <button className="m-2 p-2 rounded text-white bg-red-600" onClick={cancelEdit}>Cancel</button>
          </>
        )}
      </div> 
      <div ref={mapRef} style={{ width: "100%", height: "800px" }} />
       
    </div>


    <Footer/>
    </>
  );
}