import { Link } from 'react-router-dom';

function Login (){
    return (
        <>
        <h1>hello</h1>
        <Link to="/editRoad"  className="px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-900" >
        Edit Road
        </Link>
        </>
    )
}

export default Login