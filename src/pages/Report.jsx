import React, { useState } from "react";
import Header from "../components/Header";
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
      const res = await axios.get(`http://localhost:3000/api/reports/road-master/${inputCode}`);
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
        `http://localhost:3000/api/reports/road-inventry?road_id=${row.road_id}&dist_code=${row.dist_code}`
        );
        console.log(res.data);
        setTable2Data(res.data);
        setShowTable2(true);
    } catch (error) {
        console.error("Axios error:", error);
        setTable2Data([]);
        setShowTable2(false);
        // Optionally show error to user
    }
  };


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
            disabled={!!submittedCode}
          />
          
          <button
            className="px-4 py-1 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 transition"
            onClick={handleSearch}
            disabled={!inputCode || !!submittedCode}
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

      {/* Second Table (hidden until Details clicked) */}
      {showTable2 && table2Data.length > 0 && (
        <div className="bg-white m-6 p-4 rounded-lg shadow">
          <h3 className="font-bold mb-2">Road Details</h3>
          <table className="min-w-full border border-gray-300">
            <thead>
              <tr>
                <th className="border px-3 py-1">Field</th>
                <th className="border px-3 py-1">Value</th>
              </tr>
            </thead>
            <tbody>
              {table2Data.map((row, idx) => (
                <tr key={idx}>
                  <td className="border px-3 py-1">{row.field}</td>
                  <td className="border px-3 py-1">{row.value}</td>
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