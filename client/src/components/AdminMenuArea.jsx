import {Link} from "react-router-dom";

const AdminMenuArea = ({adminlogout}) => {
    return (
        <div id="header-sticky" className="main-menu-area gray-bg ">
            <div className="container">
                <div className="row">
                    <div className=" col-xl-10 col-lg-8">
                        <div className="main-menu">
                            <nav>
                                <ul>
                                    {/* Dashboard */}
                                    <li className="active">
                                        <Link to='/admin/dashboard'>Dashboard</Link>
                                    </li>

                                    {/* Admin */}
                                    <li>
                                        <Link to="/admin/registration">
                                            Admin
                                        </Link>
                                        <ul className="sub-menu">
                                            <li>
                                                <Link to='/admin/registration'>
                                                    Add Admin <i className='fa fa-user'></i>
                                                </Link>
                                                <Link to='/admin/view'>
                                                    View Admin <i className='fa fa-user'></i>
                                                </Link>
                                            </li>
                                        </ul>
                                    </li>

                                    {/* Category & Sub-Category */}
                                    <li>
                                        <Link to="/admin/registration">
                                            Category & Sub-Category
                                        </Link>
                                        <ul className="sub-menu">
                                            <li>
                                                <Link to='/admin/add-category'>
                                                    Add Category <i className='fa fa-sitemap'></i>
                                                </Link>
                                                <Link to='/admin/view-category'>
                                                    View Category <i className='fa fa-sitemap'></i>
                                                </Link>
                                                <Link to='/admin/add-subcategory'>Add Sub-Category</Link>
                                                <Link to='/admin/view-subcategory'>View Sub-category</Link>
                                            </li>
                                        </ul>
                                    </li>

                                    <li><Link to="/admin/add-state">State & City</Link>
                                        <ul className="sub-menu">
                                            <li>
                                                <Link to='/admin/add-state'>Add State</Link>
                                                <Link to='/admin/view-state'>View States</Link>
                                                <Link to='/admin/add-city'>Add City</Link>
                                                <Link to='/admin/view-city'>View Cites</Link>
                                            </li>
                                        </ul>
                                    </li>

                                    <li><Link to="/admin/bookings">Bookings</Link>
                                        <ul className="sub-menu">
                                            <li>
                                                <Link to='/admin/confirm-booking'>Confirmed</Link>
                                                <Link to='/admin/complete-booking'>Completed</Link>
                                                <Link to='/admin/cancele-booking'>Canceled</Link>
                                            </li>
                                        </ul>
                                    </li>

                                    <li className=""><Link to='/admin/show-all-partner'>Partners</Link></li>
                                    <li className=""><Link to='/admin/show-all-user'>Users</Link></li>

                                    <li><Link to="/admin/add-subcategory">Settings</Link>
                                        <ul className="sub-menu">
                                            <li>
                                                <li><Link to="/admin/change-password">Change password</Link></li>
                                                <li className=""><Link to='/admin/view'>Profile</Link></li>
                                                <li><Link onClick={adminlogout} to="#">Logout</Link></li>
                                            </li>
                                        </ul>
                                    </li>
                                </ul>
                            </nav>
                        </div>
                    </div>

                    <div className="col-lg-12">
                        <div className="mobile-menu"></div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AdminMenuArea