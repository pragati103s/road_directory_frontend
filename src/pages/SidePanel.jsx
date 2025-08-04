import React, { useState } from "react";

const SidePanel = () => {
  // 1. State to manage which tab is active
  const [activeTab, setActiveTab] = useState("layers");

  // 2. Handler to set the active tab
  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div
      style={{
        width: '250px',
        background: '#f4f4f4',
        borderRight: '1px solid #ccc',
        padding: '16px',
        boxSizing: 'border-box',
      }}
    >
      {/* Tabs */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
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
      </div>

      {/* Tab Content */}
      {activeTab === "layers" && (
        <div>
          <h3>🗂️ Road Categories</h3>
          {roadCategories.map(({ id, label, cql }) => (
            <label key={id} style={{ display: 'block', marginBottom: '12px' }}>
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

          {/* Additional Layers */}
          <h3>🌍 Additional Layers</h3>
          {additionalLayers.map(({ id, label, layerUrl }) => (
            <label key={id} style={{ display: 'block', marginBottom: '12px' }}>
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
          ))}
        </div>
      )}

      {activeTab === "dropdowns" && (
        <div>
          <h3>🌍 Choose Options</h3>
          {/* Dropdown 1 */}
          <select>
            <option value="option1">Option 1</option>
            <option value="option2">Option 2</option>
            <option value="option3">Option 3</option>
          </select>

          {/* Dropdown 2 */}
          <select>
            <option value="option1">Option 1</option>
            <option value="option2">Option 2</option>
            <option value="option3">Option 3</option>
          </select>

          {/* Add more dropdowns as needed */}
        </div>
      )}

      {activeTab === "summary" && (
        <div>
          <h3>Summary</h3>
          {/* Content for the summary tab */}
          <p>Here is the summary of your selections or map data.</p>
          {/* Add any other dynamic summary content */}
        </div>
      )}
    </div>
  );
};

export default SidePanel;
