// src/components/Header.jsx


export default function Header() {
  return (
    <header className="bg-blue-800 text-white p-4 shadow-md flex justify-between items-center">
      <h1 className="text-xl font-bold">UP GRIS Portal</h1>
      <nav>
        <a  href="/pwd/" className="hover:underline mx-1.5">Home</a>
        <a  href="/pwd/gis" className="hover:underline mx-1.5">GIS</a>
        <a  href="/pwd/report" className="hover:underline mx-1.5">Report</a>
        <a  href="/pwd/roadWidening" className="hover:underline mx-1.5">Road Widening</a>
        <a  href="/pwd/login" className="hover:underline mx-1.5">Login</a>
        
      </nav>
    </header>
  );
}
