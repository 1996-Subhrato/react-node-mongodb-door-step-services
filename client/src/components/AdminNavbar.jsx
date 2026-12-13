import {Link} from "react-router-dom";
import {useNavigate} from "react-router-dom";
import {utilityFunctions} from "../utils/module";
import AdminTopBar from "./AdminTopBar.jsx";
import AdminMenuArea from "./AdminMenuArea.jsx";

function AdminNavbar() {
    const navigate = useNavigate();

    function adminlogout(e) {
        e.preventDefault(); // link not navigate anywhere
        utilityFunctions.removeCookie('adminAuthToken');
        navigate('/admin-login');
    }

    return (
        <>
            <header>
                <AdminTopBar/>

                <AdminMenuArea adminlogout={adminlogout}/>
            </header>
        </>
    )
}

export default AdminNavbar;