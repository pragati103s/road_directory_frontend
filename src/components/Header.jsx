// src/components/Header.jsx


export default function Header() {
  return (
    <header className="bg-blue-800 text-white p-4 shadow-md flex justify-between items-center">
      <h1 className="text-xl font-bold">Srishti GIS-UP</h1>
      <nav>
        <a  href="/" className="hover:underline mx-1">Home</a>
        <a  href="/report" className="hover:underline mx-1">Report</a>
        <a  href="/login" className="hover:underline mx-1">Login</a>
        
      </nav>
    </header>
  );
}
