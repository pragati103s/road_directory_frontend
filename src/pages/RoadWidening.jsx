import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import "ol/ol.css";
import { Map, View } from "ol";
import { fromLonLat } from "ol/proj";
import TileLayer from "ol/layer/Tile";
import TileWMS from "ol/source/TileWMS";
import OSM from "ol/source/OSM";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import GeoJSON from "ol/format/GeoJSON";
import { Style, Stroke } from "ol/style";
import Overlay from "ol/Overlay";

import jsPDF from "jspdf";
import html2canvas from "html2canvas";

import Header from "../components/Header";
import Legend from "../components/Legend";

function RoadWidening() {
  const mapRef = useRef(null);
  const mapObj = useRef();
  const layerRefs = useRef({});
  const popupRef = useRef();
  const popupContentRef = useRef();
  const popupCloserRef = useRef();

  const reportRef = useRef();

  const analysisLayerRef = useRef(null);

  const [districts, setDistricts] = useState([]);
  const [filters, setFilters] = useState({
    district: "",
    roadType: "",
    lane: "",
  });

   let blink = true;
   const blinkRef = useRef(true);

  const layerConfig = {
    // district: {
    //   title: 'District Boundary',
    //   layerName: 'workspace:district_layer',
    // },
    roads: {
      title: "Roads",
      layerName: "pwd_master:rd_master_pwd_4326",
    },
    traffic: {
      title: "Traffic Density",
      layerName: "pwd_master:trafficdata_pwd",
    },
    industrial_areas: {
      title: "Industrial Areas",
      layerName: "pwd_master:industry",
    },
  };

  const [layers, setLayers] = useState({});
  const [analysisData, setAnalysisData] = useState([]);

  useEffect(() => {
    const baseLayer = new TileLayer({ source: new OSM(
      {crossOrigin: 'anonymous', // 🔥 ADD THIS
        }
    ) });

    const map = new Map({
      target: mapRef.current,
      layers: [baseLayer],
      view: new View({
        center: fromLonLat([80.95529, 27.19902]),
        zoom: 7.3,
      }),
    });

    mapObj.current = map;

    return () => map.setTarget(null);
  }, []);

  //   popup
  useEffect(() => {
    if (!popupRef.current) return;

    const overlay = new Overlay({
      element: popupRef.current,
      autoPan: true,
    });

    mapObj.current.addOverlay(overlay);
    popupRef.current = overlay;
  }, []);

  useEffect(() => {
    if (!mapObj.current) return;

    mapObj.current.on("singleclick", async (evt) => {
      const coordinate = evt.coordinate;

      let featureFound = false;

      // ✅ VECTOR LAYER CLICK
      mapObj.current.forEachFeatureAtPixel(evt.pixel, (feature) => {
        featureFound = true;

        const props = feature.getProperties();

        const content = `
        <div style="padding:10px">
          <b>Road Code:</b> ${props.road_code}<br/>
          <b>Width:</b> ${props.min_width}<br/>
          <b>Category:</b> ${props.category}
        </div>
      `;

        popupContentRef.current.innerHTML = content;
        popupRef.current.setPosition(coordinate);
      });

      // ✅ WMS FEATURE INFO
      if (!featureFound) {
        const viewResolution = mapObj.current.getView().getResolution();

        const url = layerRefs.current["roads"]
          ?.getSource()
          .getFeatureInfoUrl(evt.coordinate, viewResolution, "EPSG:3857", {
            INFO_FORMAT: "application/json",
          });

        if (url) {
          const res = await fetch(url);
          const data = await res.json();

          if (data.features.length > 0) {
            const props = data.features[0].properties;

            const content = `
            <div style="padding:10px">
              <b>Road Code:</b> ${props.road_code}<br/>
              <b>Category:</b> ${props.cat}<br/>
              <b>District:</b> ${props.dist_code}
            </div>
          `;

            popupContentRef.current.innerHTML = content;
            popupRef.current.setPosition(coordinate);
          }
        }
      }
    });
  }, []);

  // popup close button
  useEffect(() => {
    if (!popupCloserRef.current || !popupRef.current) return;

    const closer = popupCloserRef.current;

    const handleClose = () => {
      popupRef.current.setPosition(undefined);
    };

    closer.addEventListener("click", handleClose);

    return () => closer.removeEventListener("click", handleClose);
  }, []);

  // district

  useEffect(() => {
    axios
      .post(`http://14.139.43.117/pwd_backend/api/districts`)
      .then((res) => {
        if (res.data.length === 0) {
          setError("No circles found."); // Set error if no data
        } else {
          setDistricts(res.data); // Set circles if data is found
        }
      })
      .catch((err) => {
        console.error("API Error:", err);
        setError("Failed to fetch circles. Please try again."); // Set error on failure
      }); // all districts
  }, []);


//   style 
useEffect(() => {
  const interval = setInterval(() => {
   blinkRef.current = !blinkRef.current;


    if (analysisLayerRef.current) {
      analysisLayerRef.current.changed(); // 🔥 re-render
    }
  }, 700); // speed

  return () => clearInterval(interval);
}, []);

  // Build CQL filter
  const buildCQLFilter = () => {
    let conditions = [];

    if (filters.district) {
      conditions.push(`dist_code='${filters.district}'`);
    }

    if (filters.roadType) {
      conditions.push(`cat='${filters.roadType}'`);
    }

    return conditions.join(" AND ");
  };

  // Normal WMS layer
  const createWMSLayer = (layerName, cqlFilter = "") => {
    return new TileLayer({
      source: new TileWMS({
        url: "http://14.139.43.117/geoserver/pwd_master/wms",
        // url: "http://localhost:8086/geoserver/pwd_master/wms",
         crossOrigin: 'anonymous', // 🔥 ADD THIS
        params: {
          LAYERS: layerName,
          TILED: true,
          ...(filters.district && {
            CQL_FILTER: `dist_code='${filters.district}'`,
          }),
        },
        serverType: "geoserver",
      }),
    });
  };

  // Normal Road Layer
  const createRoadLayer = (cql) => {
    console.log(cql, "118");

    return new TileLayer({
      source: new TileWMS({
        // url: "http://localhost:8086/geoserver/pwd_master/wms",
        url: 'http://14.139.43.117/geoserver/pwd_master/wms',
         crossOrigin: 'anonymous', // 🔥 ADD THIS
        params: {
          LAYERS: "pwd_master:rd_master_pwd_4326",
          TILED: true,
          ...(cql && { CQL_FILTER: cql }),
        },
        serverType: "geoserver",
      }),
    });
  };

  // Analysis Road Layer (SQL VIEW)
  const createAnalysisRoadLayer = () => {
    return new TileLayer({
      source: new TileWMS({
        url: "http://14.139.43.117/geoserver/pwd_master/wms",
         crossOrigin: 'anonymous', // 🔥 ADD THIS
        params: {
          LAYERS: "pwd_master:road_analysis",
          TILED: true,
          VIEWPARAMS: `width:${filters.lane};district:${filters.district};roadType:${filters.roadType}`,
        },
        serverType: "geoserver",
      }),
    });
  };

  // Toggle layers
  const handleLayerChange = (key) => {
    console.log(key);

    const isActive = layers[key];
    const cql = buildCQLFilter();

    if (isActive) {
      const layer = layerRefs.current[key];
      mapObj.current.removeLayer(layer);
      delete layerRefs.current[key];
    } else {
      let newLayer;

      if (key === "roads") {
        console.log("161");

        newLayer = createRoadLayer(cql);
      } else {
        // newLayer = createWMSLayer(layerConfig[key].layerName, cql);
        newLayer = createWMSLayer(layerConfig[key].layerName);
        console.log("166");
      }

      mapObj.current.addLayer(newLayer);
      layerRefs.current[key] = newLayer;
    }

    setLayers((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Apply filters + analysis
  const applyFilters = () => {
    console.log("hello");
    console.log("FILTERS:", filters);
    const cql = buildCQLFilter();

    Object.keys(layerRefs.current).forEach((key) => {
      const layer = layerRefs.current[key];

      if (!layer) return;

      const source = layer.getSource();

       if (key === 'roads') {
          const cql = buildCQLFilter();

          if (filters.width) {
         // analysis layer handle अलग से होगा
            mapObj.current.removeLayer(layer);
            delete layerRefs.current[key];

            const newLayer = createAnalysisRoadLayer();
            mapObj.current.addLayer(newLayer);
            layerRefs.current[key] = newLayer;

          } else {
            source.updateParams({
              CQL_FILTER: cql,
            });
          }

        } else {
          // 🔥 IMPORTANT: reset params (NO FILTER)
          source.updateParams({
            CQL_FILTER: null,
          });
        }          
    });                   
      // mapObj.current.removeLayer(layerRefs.current[key]);

    //   let newLayer;

    //   if (key === "roads") {
    //     if (filters.lane) {
    //       newLayer = createAnalysisRoadLayer();
    //     }else {
    //       newLayer = createRoadLayer(cql);
    //     }
    //   } else {
    //     newLayer = createWMSLayer(layerConfig[key].layerName); // ✅ no filter
    //   }

    //   mapObj.current.addLayer(newLayer);
    //   layerRefs.current[key] = newLayer;
    // });

    // 🔥 ADD THIS LINE (IMPORTANT)
    console.log(filters.district && filters.roadType && filters.lane);

    if (filters.district && filters.roadType && filters.lane) {
      fetchAnalysisData();
    }
    layerRefs.current = {};
  };

  const fetchAnalysisData = async () => {
    try {
      const [minWidth, maxWidth] = filters.lane.split("-");
      const response = await axios.post(
        "http://14.139.43.117/pwd_backend/api/widening/roads",
        {
          district: filters.district,
          road_category: filters.roadType,
          min_width: Number(minWidth),
          //   max_width: Number(maxWidth),
        }
      );

      const geojson = response.data.data;
      console.log(geojson);
      setAnalysisData(geojson.features);

      // 🔥 Remove old analysis layer
      if (analysisLayerRef.current) {
        mapObj.current.removeLayer(analysisLayerRef.current);
      }

      const vectorSource = new VectorSource({
        features: new GeoJSON().readFeatures(geojson, {
          featureProjection: "EPSG:3857",
        }),
      });

     

      const getBlinkStyle = (feature) => {
  const reason = feature.get('reason');

  let color = 'gray';

  if (reason === 'TRAFFIC') color = 'red';
  else if (reason === 'INDUSTRY') color = 'blue';

  return [
    // 🔥 Outer glow (blur feel)
    new Style({
      stroke: new Stroke({
        color: blinkRef.current ? color + '55' : color + '22', // light glow
        width: blinkRef.current ? 3 : 2, // big width = glow
      }),
    }),

    // 🔥 Main line
    new Style({
      stroke: new Stroke({
        color: color,
        width: blinkRef.current ? 3 : 1, // blink effect
      }),
    }),
  ];
};

      //   stle

      const vectorLayer = new VectorLayer({
        source: vectorSource,
        style: getBlinkStyle,
      });

      mapObj.current.addLayer(vectorLayer);
      analysisLayerRef.current = vectorLayer;
    } catch (error) {
      console.error("API Error:", error);
    }
  };

 

  // pdf generate
  const getMapImage = () => {
    const mapCanvas = document.querySelector(".ol-layer canvas");
    return mapCanvas.toDataURL("image/png");
  };

  const generatePDF = async () => {
    const pdf = new jsPDF();

    // 🗺️ Map image
    const mapImage = getMapImage();

    pdf.text("Road Analysis Report", 10, 10);
    pdf.addImage(mapImage, "PNG", 10, 20, 180, 80);

    // 📊 Table
    let startY = 110;

    if (analysisData.length > 0) {
      const columns = Object.keys(analysisData[0].properties).filter(
        (k) => k !== "geom"
      );

      // header
      columns.forEach((col, i) => {
        pdf.text(col.toUpperCase(), 10 + i * 40, startY);
      });

      startY += 10;

      // rows
      analysisData.forEach((f, rowIndex) => {
        columns.forEach((col, colIndex) => {
          pdf.text(
            String(f.properties[col]),
            10 + colIndex * 40,
            startY + rowIndex * 8
          );
        });
      });
    }

    pdf.save("Road_Report.pdf");
  };

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col">
      <Header />

      <div className="flex flex-1">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-md p-4">
          <h2 className="text-lg font-semibold mb-4">Layers</h2>
          <ul className="space-y-2">
            {Object.keys(layerConfig).map((key) => (
              <li key={key} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={layers[key] || false}
                  onChange={() => handleLayerChange(key)}
                />
                {layerConfig[key].title}
              </li>
            ))}
          </ul>
        </div>

        {/* Map Section */}
        <div className="flex-1 flex flex-col">
          {/* Filters */}
          <div className="bg-white shadow-md p-4 flex flex-wrap gap-4 items-center">
            <select
              className="mt-2  p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none 
            focus:ring-2 focus:ring-indigo-500"
              onChange={(e) =>
                setFilters({ ...filters, district: e.target.value })
              }
            >
              <option value="">Select District</option>
              {districts.map((district) => (
                <option key={district.dist_code} value={district.dist_code}>
                  {district.dist_name}
                </option>
              ))}
            </select>

            <select
              className="border p-2 rounded"
              onChange={(e) =>
                setFilters({ ...filters, roadType: e.target.value })
              }
            >
              <option value="">Road Category</option>
              <option value="NH">NH</option>
              <option value="SH">SH</option>
              <option value="MD">MD</option>
              <option value="OD">OD</option>
              <option value="VR">VR</option>
            </select>

            <select
              className="border p-2 rounded"
              onChange={(e) => setFilters({ ...filters, lane: e.target.value })}
            >
              <option value="">Select Lane</option>

              <option value="10.5-999">4 Lane and above</option>
              <option value="7-10.5">2 Lane + PS</option>
              <option value="5.5-7">2 Lane</option>
              <option value="3.75-5.5">1.5 Lane</option>
              <option value="0-3.75">1 Lane</option>
            </select>

            <button
              onClick={applyFilters}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Apply
            </button>
            <button
              onClick={generatePDF}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              Download Report
            </button>
          </div>

          {/* Map */}
          <div className="flex-1 m-4 bg-gray-300 rounded-lg">
            <div ref={mapRef} style={{ width: "100%", height: "100%" }} />
            {/* 🔥 Legend */}
            <Legend layers={layers} filters={filters} />
          </div>
        </div>
      </div>
      {/* popup */}
      <div ref={popupRef} className="ol-popup">
        <div ref={popupContentRef}></div>
        <button ref={popupCloserRef}>Close</button>
      </div>

      {/* report */}
      <div
        ref={reportRef}
        style={{
          position: "absolute",
          left: "-9999px",
          top: 0,
          width: "800px",
          background: "#ffffff",
          padding: "20px",
          color: "#000",
        }}
      >
        <h2 style={{ fontSize: "18px", fontWeight: "bold" }}>
          Road Analysis Report
        </h2>

        {/* Map Image */}
        {/* {mapImage && (
    <img src={mapImage} style={{ width: "100%", marginTop: "10px" }} />
  )} */}

        {/* Table */}
        <table
          border="1"
          cellPadding="5"
          style={{ marginTop: "10px", width: "100%" }}
        >
          <thead>
            <tr>
              <th>ROAD_CODE</th>
              <th>MIN_WIDTH</th>
              <th>TRAFFIC</th>
              <th>INDUSTRY</th>
              <th>REASON</th>
            </tr>
          </thead>
          <tbody>
            {analysisData.map((f, i) => (
              <tr key={i}>
                <td>{f.properties.road_code}</td>
                <td>{f.properties.min_width}</td>
                <td>{f.properties.has_traffic}</td>
                <td>{f.properties.near_industry}</td>
                <td>{f.properties.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RoadWidening;
