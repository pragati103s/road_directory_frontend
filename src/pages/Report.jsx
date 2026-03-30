import React, { useState,  useEffect, useRef } from "react";
import Header from "../components/Header";
import OSM from "ol/source/OSM";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import TileWMS from "ol/source/TileWMS";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import GeoJSON from "ol/format/GeoJSON";
import axios from "axios";
function Report() {
    // Get today's date in required format
  const today = new Date();
  const formattedDate = today.toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const [inputCode, setInputCode] = useState("");
  const [submittedCode, setSubmittedCode] = useState("");
  const [label, setLabel] = useState("Road Details by SRISHTI Code :");

  const [table1Data, setTable1Data] = useState([]); // Data for first table
  const [table2Data, setTable2Data] = useState([]); // Data for second table
  const [showTable2, setShowTable2] = useState(false);

  const [showMap, setShowMap] = useState(false);
  const [roadGeoJson, setRoadGeoJson] = useState(null);
  const mapRef = useRef();

  const handleInputChange = (e) => {
    // Only allow uppercase alphanumeric, max 10 chars
    let value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (value.length > 10) value = value.slice(0, 10);
    setInputCode(value);
  };

  const handleSearch = async () => {
    setSubmittedCode(inputCode);
    setLabel("Your SRISHTI code is :");
     // Fetch first table data from API
    // Example: /api/table1?code=SRISHTICODE
    try {
        // console.log("res.data");
      // const res = await axios.get(`http://localhost:3000/api/reports/road-master/${inputCode}`);
      const res = await axios.get(`http://14.139.43.117/pwd_backend/api/reports/road-master/${inputCode}`);
      console.log(res);
      
      setTable1Data(res.data);
      setShowTable2(false);
    } catch (error) {
      console.error("Axios error:", error);
      setTable1Data([]);
      setShowTable2(false); // Hide second table initially
      // Optionally show error to user
    } 
  };

  const handleDetailsClick = async (row) => {
    // Fetch second table data from API using row info
    // Example: /api/table2?road_id=row.road_id
    try {
        const res = await axios.get(
        `http://14.139.43.117/pwd_backend/api/reports/road-inventry?road_id=${row.road_id}&dist_code=${row.dist_code}`
        );
        console.log(res.data);
        setTable2Data(res.data);
        setShowTable2(true);

         // Road GeoJSON (vector) data
        const geoRes = await axios.get(
          `http://14.139.43.117/pwd_backend/api/reports/road-geojson/${row.road_id}&${row.dist_code}`
        );
        setRoadGeoJson(geoRes.data);
        setShowMap(true);
        } catch (error) {
        console.error("Axios error:", error);
        setTable2Data([]);
        setShowTable2(false);
        // Optionally show error to user
         setShowMap(false);
    }
  };

  
useEffect(() => {
  if (showMap && mapRef.current && roadGeoJson) {
    // Remove previous map instance if any
    if (mapRef.current.olMap) {
      mapRef.current.olMap.setTarget(null);
    }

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

    // Vector layer for selected road
    const vectorSource = new VectorSource({
      features: new GeoJSON().readFeatures(roadGeoJson, {
        featureProjection: "EPSG:3857",
      }),
    });
    const vectorLayer = new VectorLayer({ source: vectorSource });
 const baseLayer = new TileLayer({ source: new OSM() });
    // Map instance
    const olMap = new Map({
      target: mapRef.current,
      layers: [baseLayer, wmsLayer, vectorLayer],
      view: new View({
        center: [82.7129, 26.0902], // update as needed
        zoom: 10,
      }),
    });

    // Fit to vector feature
    if (vectorSource.getFeatures().length > 0) {
      olMap.getView().fit(vectorSource.getFeatures()[0].getGeometry().getExtent(), { maxZoom: 14 });
    }

    mapRef.current.olMap = olMap;
  }
}, [showMap, roadGeoJson]);


  return (
    <div className="bg-gray-100 min-h-screen">
      <Header />
      <div className="flex justify-between items-center bg-white px-5 py-2  shadow">
        <div className="font-bold text-base">
          Today is: {formattedDate}
        </div>
        <div className="flex items-center">
          <label className="mr-2 font-medium">{label}</label>
          {submittedCode && (
            <span className="mx-3 font-semibold text-blue-700">{submittedCode}</span>
          )}
          <input
            type="text"
            value={inputCode}
            onChange={handleInputChange}
            className="border border-gray-300 rounded px-3 py-1 mr-2 uppercase font-mono w-40"
            maxLength={10}
            placeholder="Enter SRISHTI Code"
            // disabled={!!submittedCode}
          />
          
          <button
            className="px-4 py-1 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 transition"
            onClick={handleSearch}
            // disabled={!inputCode || !!submittedCode}
          >
            Search
          </button>
        
        </div>
      </div>

        {/* First Table */}
      {table1Data.length > 0 && (
        <div className="bg-white m-6 p-4 rounded-lg shadow">
          <h3 className="font-bold mb-2">Roads List</h3>
          <table className="min-w-full border border-gray-300">
            <thead>
              <tr>
                <th className="border px-3 py-1">District Name</th>
                <th className="border px-3 py-1">Road ID</th>
                <th className="border px-3 py-1">Road Name</th>
                <th className="border px-3 py-1">Division</th>
                <th className="border px-3 py-1">From Chainage</th>
                <th className="border px-3 py-1">To Chainage</th>
                <th className="border px-3 py-1">Length</th>
                <th className="border px-3 py-1">View Detail</th>
              </tr>
            </thead>
            <tbody>
              {table1Data.map((row, idx) => (
                <tr key={row.road_id || idx}>
                  <td className="border px-3 py-1">{row.dist_name}</td>
                  <td className="border px-3 py-1">{row.road_id}</td>
                  <td className="border px-3 py-1">{row.road_name}</td>
                  <td className="border px-3 py-1">{row.div_code}</td>
                  <td className="border px-3 py-1">{row.chainage_from}</td>
                  <td className="border px-3 py-1">{row.chainage_to}</td>
                  <td className="border px-3 py-1">{row.gis_length}</td>
                  {/* <td className="border px-3 py-1">{row.category}</td> */}
                  <td className="border px-3 py-1 text-center">
                    <button
                      className="px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                      onClick={() => handleDetailsClick(row)}
                    >
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showMap && (
        <div className="bg-white m-6 p-4 rounded-lg shadow">
          <div className="mb-4" style={{ width: "100%", height: "350px" }}>
            <div ref={mapRef} style={{ width: "100%", height: "100%" }} />
          </div>
          {/* Second Table */}
          <h3 className="font-bold mb-2">Road Details</h3>
          <table className="min-w-full border border-gray-300">
            {/* ...table head and body as before... */}
          </table>
        </div>
      )}


      {/* Second Table (hidden until Details clicked) */}
      {showTable2 && table2Data.length > 0 && (
        <div className="bg-white m-6 p-4 rounded-lg shadow">
          <h3 className="font-bold mb-2">Road Details</h3>
          <table className="min-w-full border border-gray-300">
            <thead>
              <tr>
                <th className="border px-3 py-1">Road Directory Code (6 Digit)</th>
                <th className="border px-3 py-1">Distct Name</th>
                <th className="border px-3 py-1">Division</th>
                <th className="border px-3 py-1">Owner</th>
                <th className="border px-3 py-1">Km</th>
                <th className="border px-3 py-1">Section Length (m)</th>
                <th className="border px-3 py-1">Carriage Way Width (m)</th>
                <th className="border px-3 py-1">Surface Type</th>
                <th className="border px-3 py-1">Year</th>
                <th className="border px-3 py-1">Month</th>
                <th className="border px-3 py-1">Granular Thickness bincl. Granular /BOE / Kankar(mm)</th>
                <th className="border px-3 py-1">Bituminous Thickness (In case of BM, DBM, BC, SDBC only)(mm)</th>
                <th className="border px-3 py-1">Total Thickness (mm)</th>
                <th className="border px-3 py-1">Block</th>
                <th className="border px-3 py-1">Tehsil</th>
                <th className="border px-3 py-1">Vidhan Sabha</th>
                <th className="border px-3 py-1">Lok Sabha</th>
                <th className="border px-3 py-1">Within Municipality</th>
               
              </tr>
            </thead>
            <tbody>
              {table2Data.map((row, idx) => (
                <tr key={idx}>
                  <td className="border px-3 py-1">{row.inventory_code}</td>
                  <td className="border px-3 py-1">{row.dist_code}</td>
                  <td className="border px-3 py-1">{}</td>
                  <td className="border px-3 py-1">{row.owner}</td>
                  <td className="border px-3 py-1">{row.chainage_to}</td>
                  <td className="border px-3 py-1">{row.pavment_width}</td>
                  <td className="border px-3 py-1">{row.pavment_surface_type}</td>
                  <td className="border px-3 py-1">{row.ren_year}</td>
                  <td className="border px-3 py-1">{row.ren_month}</td>
                  <td className="border px-3 py-1">{row.grandular_thickness}</td>
                  <td className="border px-3 py-1">{row.bituminous_thickness}</td>
                  <td className="border px-3 py-1">{row.total_thickness}</td>
                  <td className="border px-3 py-1">{row.block}</td>
                  <td className="border px-3 py-1">{row.tahsil}</td>
                  <td className="border px-3 py-1">{row.vidhan_sabha}</td>
                  <td className="border px-3 py-1">{row.municipality}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Report;