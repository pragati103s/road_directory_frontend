import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
// import GISPage from './pages/GISPage';
// import WmsOnClickMap from './pages/GISPageTest';
import AllRoadMapWithFilters from './pages/GISPageWithCQLFilter';

import Login from './pages/Login';
import EditRoad from './pages/EditRoad';
import Report from './pages/Report';
import RoadWidening from './pages/RoadWidening';
function App() {


  return (
    <>
     <Router basename='/pwd'>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* <Route path="/gis" element={<GISPage />} /> */}
        <Route path="/gis" element={<AllRoadMapWithFilters />} />
      
        <Route path="/login" element={<Login />} />
        <Route path="/editRoad" element={<EditRoad />} />
        <Route path="/roadWidening" element={<RoadWidening />} />
        <Route path="/report" element={<Report />} />
      </Routes>
    </Router>
    </>
  )
}

export default App
