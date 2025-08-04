import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
// import GISPage from './pages/GISPage';
// import WmsOnClickMap from './pages/GISPageTest';
import AllRoadMapWithFilters from './pages/GISPageWithCQLFilter';
import SidePanel from './pages/SidePanel';
import Login from './pages/Login';
import EditRoad from './pages/EditRoad';
import Report from './pages/Report';
function App() {


  return (
    <>
     <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* <Route path="/gis" element={<GISPage />} /> */}
        <Route path="/gis" element={<AllRoadMapWithFilters />} />
        <Route path="/sidepanel" element={<SidePanel />} />
        <Route path="/login" element={<Login />} />
        <Route path="/editRoad" element={<EditRoad />} />
        <Route path="/report" element={<Report />} />
      </Routes>
    </Router>
    </>
  )
}

export default App
