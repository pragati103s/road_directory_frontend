function Legend({ layers, filters }) {

  const geoserverUrl = "http://localhost:8086/geoserver";

  return (
    <div className="absolute bottom-4 right-4 bg-white shadow-lg rounded-lg p-4 w-64 text-sm">

      <h3 className="font-semibold mb-2">Legend</h3>

      {/* WMS Legends */}
      {layers.roads && (
        <div className="mb-3">
          <p className="font-medium">Roads</p>
          <img
            src={`${geoserverUrl}/pwd_master/wms?REQUEST=GetLegendGraphic&LAYER=pwd_master:rd_master_pwd_4326&FORMAT=image/png`}
            alt="roads legend"
          />
        </div>
      )}

      {layers.traffic && (
        <div className="mb-3">
          <p className="font-medium">Traffic</p>
          <img
            src={`${geoserverUrl}/pwd_master/wms?REQUEST=GetLegendGraphic&LAYER=pwd_master:trafficdata`}
            alt="traffic legend"
          />
        </div>
      )}

      {layers.industrial_areas && (
        <div className="mb-3">
          <p className="font-medium">Industry</p>
          <img
            src={`${geoserverUrl}/pwd_master/wms?REQUEST=GetLegendGraphic&LAYER=pwd_master:industry`}
            alt="industry legend"
          />
        </div>
      )}

       {/* Analysis */}
  <div>
    <p className="font-medium">Road Analysis</p>

    <div className="flex items-center gap-2">
      <div className="w-6 h-1 bg-red-600"></div>
      <span>Traffic (High Priority)</span>
    </div>

    <div className="flex items-center gap-2">
      <div className="w-6 h-1 bg-blue-600"></div>
      <span>Industry (Medium Priority)</span>
    </div>

    <div className="flex items-center gap-2">
      <div className="w-6 h-1 bg-gray-500"></div>
      <span>Low Priority</span>
    </div>
    </div>


    </div>
  );
}

export default Legend;