import React, { useState, useEffect } from "react";
import { Listbox } from "@headlessui/react";
import axios from "axios";


const DynamicDropdowns = ({onFilterChange}) => {
  const [selectedOption, setSelectedOption] = useState("zone"); // default to "road wise"
  const [loading, setLoading] = useState(false);
  const [roadCategories, setRoadCategories] = useState([]);
 
 

  const [zones, setZones] = useState([]);
  const [circles, setCircles] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [road, setRoad] = useState([]);

  const [selectedZone, setSelectedZone] = useState("");
  const [selectedCircle, setSelectedCircle] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("");
  const [selectedRoad, setSelectedRoad] = useState("");
  const [error, setError] = useState("");  // New state for error messages

  // Fetch data when selected option changes
  useEffect(() => {
    setLoading(true);
    // if (selectedOption === "road") {
    //   // Fetch road wise data (districts and road categories)
    //   fetchDistricts().then((data) => {
    //     setDistricts(data);
    //     setLoading(false);
    //   });
    //   fetchRoadCategories().then((data) => {
    //     setRoadCategories(data);
    //     setLoading(false);
    //   });
    // } else {
    //   // Fetch zone wise data (zones)
    //   fetchZones().then((data) => {
    //     setZones(data);
    //     setLoading(false);
    //   });
    // }
  }, [selectedOption]);

/// fetch values from api ---------------------------------------- zone---------------------------------------------------
  useEffect(() => {
    // Fetch all zones on mount
    axios.get("http://14.139.43.117/pwd_backend/api/zones").then((res) => 
      { 
        // console.log(res.data);
        setZones(res.data)
      });
  }, []);
// +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++circle+++++++++++++++++++++++++++++++++++++++++++++++++++++
  useEffect(() => {
    
    // console.log(selectedZone);
    setError("");  // Reset error message on each API call

    if (selectedZone) {
      axios
        .post("http://14.139.43.117/pwd_backend/api/circle/circle", {
          zone_code: selectedZone, // Pass the selected zone here
        })
        .then((res) => {
          if (res.data.length === 0) {
            setError("No circles found for the selected zone.");  // Set error if no data
          } else {
            setCircles(res.data);  // Set circles if data is found
          }
        })
        .catch((err) => {
          console.error("API Error:", err);

          // Check if the error is due to a response with a message
          if (err.response && err.response.data && err.response.data.error) {
            // Display error from the API response data
            setError(err.response.data.error);  // Set dynamic error message
            // setCircles("");
          } else {
            // General error if something else fails
            setError("Failed to fetch circles. Please try again.");
          }
        });
    } else {
      axios
        .post("http://14.139.43.117/pwd_backend/api/circle/circle") // Fetch all circles if no zone is selected
        .then((res) => {
          if (res.data.length === 0) {
            setError("No circles found.");  // Set error if no data
          } else {
            setCircles(res.data);  // Set circles if data is found
          }
        })
        .catch((err) => {
          console.error("API Error:", err);
          setError("Failed to fetch circles. Please try again.");  // Set error on failure
        });
      }
    setSelectedCircle(""); // reset next levels
    setDistricts([]);
    setDivisions([]);
  }, [selectedZone]);
// +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++district+++++++++++++++++++++++++++++++++++++++++++++++++++++

  useEffect(() => {
    // console.log(selectedCircle);
    if (selectedCircle) {
      axios
      .post("http://14.139.43.117/pwd_backend/api/districts", {
        circle_code: selectedCircle
      }).then((res) => {
        if (res.data.length === 0) {
            setError("No District found for the selected zone.");  // Set error if no data
          } else {
            setDistricts(res.data)  // Set circles if data is found
          }
        
        })
        .catch((err) => {
          console.error("API Error:", err);

          // Check if the error is due to a response with a message
          if (err.response && err.response.data && err.response.data.error) {
            // Display error from the API response data
            setError(err.response.data.error);  // Set dynamic error message
            // setCircles("");
          } else {
            // General error if something else fails
            setError("Failed to fetch Ditrict. Please try again.");
          }
        });
    } else {
      axios.post(`http://14.139.43.117/pwd_backend/api/districts`).
      then((res) => {
        if (res.data.length === 0) {
            setError("No circles found.");  // Set error if no data
          } else {
            setDistricts(res.data)  // Set circles if data is found
          }
        })
        .catch((err) => {
          console.error("API Error:", err);
          setError("Failed to fetch circles. Please try again.");  // Set error on failure
        });; // all districts
    }
    setSelectedDistrict("");
    setDivisions([]);
  }, [selectedCircle]);

  useEffect(() => {
    if (selectedDistrict) {
      axios.post("http://14.139.43.117/pwd_backend/api/division",{
        dist_code : selectedDistrict
      })
      .then((res) => {
          if (res.data.length === 0) {
            setError("No Division found for the selected zone.");  // Set error if no data
          } else {
            setDivisions(res.data);  // Set circles if data is found
          }
        })
        .catch((err) => {
          console.error("API Error:", err);

          // Check if the error is due to a response with a message
          if (err.response && err.response.data && err.response.data.error) {
            // Display error from the API response data
            setError(err.response.data.error);  // Set dynamic error message
            // setCircles("");
          } else {
            // General error if something else fails
            setError("Failed to fetch Division. Please try again.");
          }
        });
    } else {
      axios.post("http://14.139.43.117/pwd_backend/api/division")
      .then((res) => {
          if (res.data.length === 0) {
            setError("No Division found.");  // Set error if no data
          } else {
            setDivisions(res.data);  // Set circles if data is found
          }
        })
        .catch((err) => {
          console.error("API Error:", err);
          setError("Failed to fetch Division. Please try again.");  // Set error on failure
        }); // all divisions
    }
  }, [selectedDistrict]);
  useEffect(() => {
    if (selectedDistrict) {
      // axios.post("http://14.139.43.117/pwd_backend/api/division",{
      axios.post("http://localhost:3000/api/road",{
        dist_code : selectedDistrict
      })
      .then((res) => {
          if (res.data.length === 0) {
            setError("No Road found for the selected zone.");  // Set error if no data
          } else {
            setRoad(res.data);  // Set circles if data is found
          }
        })
        .catch((err) => {
          console.error("API Error:", err);

          // Check if the error is due to a response with a message
          if (err.response && err.response.data && err.response.data.error) {
            // Display error from the API response data
            setError(err.response.data.error);  // Set dynamic error message
            // setCircles("");
          } else {
            // General error if something else fails
            setError("Failed to fetch Road. Please try again.");
          }
        });
    } else {
      // axios.post("http://14.139.43.117/pwd_backend/api/division")
      axios.post("http://localhost:3000/api/road")
      .then((res) => {
          if (res.data.length === 0) {
            setError("No Road found.");  // Set error if no data
          } else {
            setRoad(res.data);  // Set circles if data is found
          }
        })
        .catch((err) => {
          console.error("API Error:", err);
          setError("Failed to fetch Road. Please try again.");  // Set error on failure
        }); // all divisions
    }
  }, [selectedDistrict]);
/// end fetch values from api ------------------------------------------------------------------------------------------- 

  // Handle radio button change
  const handleRadioChange = (e) => {
    setSelectedOption(e.target.value);
  };

  // In DynamicDropdowns.jsx
// const handleChange = (e) => {
//   const field = e.target.name; // e.g., 'district'
//   const value = e.target.value;
//   if (props.onFilterChange) {
//     props.onFilterChange({ field, value });
//   }
// };

  return (
    <div className="container mx-auto p-4 bg-gray-100 rounded-lg shadow-lg h-130">
      {/* Radio Buttons */}
      {/* <div className="flex justify-around space-x-6 mb-6">
        <label className="flex items-center space-x-2 text-lg">
          <input
            type="radio"
            id="roadWise"
            name="selection"
            value="road"
            checked={selectedOption === "road"}
            onChange={handleRadioChange}
            className="h-4 w-4"
          />
          <span>Road Wise</span>
        </label>
        <label className="flex items-center space-x-2 text-lg">
          <input
            type="radio"
            id="zoneWise"
            name="selection"
            value="zone"
            checked={selectedOption === "zone"}
            onChange={handleRadioChange}
            className="h-4 w-4"
          />
          <span>Zone Wise</span>
        </label>
      </div> */}

      {/* Dropdowns container */}
      <div
        className={`transition-all duration-300 ease-in-out ${
          selectedOption === "road" ? "block" : "hidden"
        }`}
      >
        <h3 className="text-2xl font-semibold mb-4">Road Wise</h3>
        {/* District Dropdown */}
        <div className="mb-4">
          <label className="block text-lg font-medium">Select District</label>
          <select className="mt-2 w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">Select District</option>
            {/* {districts.length > 0 ? (
              districts.map((district, index) => (
                <option key={index} value={district}>
                  {district}
                </option>
              ))
            ) : (
              <option>Loading...</option>
            )} */}
          </select>
        </div>

        {/* Road Category Dropdown */}
        <div className="mb-4">
          <label className="block text-lg font-medium">Select Road Category</label>
          <select className="mt-2 w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">Select Road Category</option>
            {/* {roadCategories.length > 0 ? (
              roadCategories.map((category, index) => (
                <option key={index} value={category}>
                  {category}
                </option>
              ))
            ) : (
              <option>Loading...</option>
            )} */}
          </select>
        </div>
      </div>

      <div
        className={`transition-all duration-300 ease-in-out ${
          selectedOption === "zone" ? "block" : "hidden"
        }`}
      >
        <h3 className="text-2xl font-semibold mb-4">Zone Wise</h3>
        <label className="block text-lg font-medium">Select Road Category</label>
        <select className="mt-2 w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
         value={selectedZone} 
         onChange={(e) => {
          setSelectedZone(e.target.value);
            if (onFilterChange) {
              onFilterChange({ field: "zone_code", value: e.target.value });
            }
          }}>
        <option value="">Select Zone</option>
        {zones.map((zone) => (
          <option key={zone.zone_code} value={zone.zone_code}>
            {zone.zone_name}
          </option>
        ))}
      </select>
      
<label className="block text-lg font-medium">Select Circle</label>
      <select  className="mt-2 w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
       value={selectedCircle} onChange={(e) =>{
         setSelectedCircle(e.target.value)
          if (onFilterChange) {
              onFilterChange({ field: "circle_code", value: e.target.value });
            }
       }}>
        <option value="">Select Circle</option>
        {circles.map((circle) => (
          <option key={circle.circle_code} value={circle.circle_code}>
            {circle.circle_name}
          </option>
        ))}
      </select>
<label className="block text-lg font-medium">Select District</label>
      <select  className="mt-2 w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
       value={selectedDistrict} onChange={(e) =>{
         setSelectedDistrict(e.target.value)
         if (onFilterChange) {
              onFilterChange({ field: "dist_code", value: e.target.value });
            }
       }}>
        <option value="">Select District</option>
        {districts.map((district) => (
          <option key={district.dist_code} value={district.dist_code}>
            {district.dist_name}
          </option>
        ))}
      </select>
      <label className="block text-lg font-medium">Select Division</label>
      <select  className="mt-2 w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      value={selectedDivision} onChange={(e) =>{
         setSelectedDivision(e.target.value)
         if (onFilterChange) {
              onFilterChange({ field: "div_code", value: e.target.value });
            }
       }}
      >
        <option value="">Select Division</option>
        {divisions.map((division) => (
          <option key={division.div_id} value={division.div_code}>
            {division.div_name}
          </option>
        ))}
      </select>
      {/* <label className="block text-lg font-medium">Select Road</label>
      <select  className="mt-2   p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        style={{
          minWidth: "30px",          // 👈 ensures minimum width
          maxWidth: "90px",         // 👈 prevents overflow
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap"
        }}
      value={selectedRoad} onChange={(e) =>{
         setSelectedRoad(e.target.value)
         if (onFilterChange) {
              onFilterChange({ field: "div_code", value: e.target.value });
            }
       }}
      >
        <option value="">Select Road</option>
        {road.map((road) => (
          <option   className="truncate"     title={road.road_name} 
           key={road.road_id} value={road.road_code}>
            {road.road_name}
          </option>
        ))}
      </select> */}

       <label className="block text-lg font-medium">Select Road</label>
      <Listbox
        value={selectedRoad}
        onChange={(value) => {
          setSelectedRoad(value);
          if (onFilterChange) {
            onFilterChange({ field: "div_code", value: value.road_code });
          }
        }}
      >
        <Listbox.Button className="w-full truncate border rounded-md p-2">
          {selectedRoad ? selectedRoad.road_name : "Select Road"}
        </Listbox.Button>
        <Listbox.Options className="mt-1 max-h-60 w-full overflow-auto border rounded-md bg-white shadow-lg">
          {road.map((r) => (
            <Listbox.Option
              key={r.road_id}
              value={r}
              className="cursor-pointer p-2 truncate hover:bg-gray-100"
              title={r.road_name}
            >
              {r.road_name}
            </Listbox.Option>
          ))}
        </Listbox.Options>
      </Listbox>

 

  

       {error && <div className="error-message" style={{ color: "red" }}>{error}</div>}  {/* Display dynamic error */}
      </div>

   

    </div>
  );
};

export default DynamicDropdowns;
