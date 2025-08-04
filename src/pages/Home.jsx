// src/pages/Home.jsx
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-blue-100">
      <h1 className="text-4xl font-bold mb-6">Srishti GIS-Portal (UP)</h1>
      <Link to="/gis"  className="px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-900" >
        Go to GIS Portal
      </Link>
      <Link to="/sidepanel"  className="px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-900" >
        Sidepanel
      </Link>
    </div>
  );
}
