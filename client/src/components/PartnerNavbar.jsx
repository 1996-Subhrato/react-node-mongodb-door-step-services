import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { utilityFunctions } from "../utils/module";

function UserNavbar() {

  const navigate = useNavigate();

  function partnerlogout(e) {
    e.preventDefault(); // link not navigate anywhere
    utilityFunctions.removeCookie('partnerAuthToken');
    navigate('/');
  }

  return (
    <>
      <header>
        {/* <!-- header-top-area-start --> */}
        <div className="header-top-area blue-bg">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-md-3 col-6 site-branding">
                <div className="header-logo">
                  <a href="index.html"><img src="assets/img/logo/1.png" alt="" /></a>
                </div>
              </div>
              <div className="col-xl-5 col-lg-6 col-md-9 d-none d-md-block">
                <div className="header-left">
                  <div className="header-text">
                    <div className="header-icon">
                      <i className="fa fa-phone"></i>
                      <i className="paint-roller"></i>
                    </div>
                    <div className="header-info">
                      <span className="phone">+00-1202-235</span>
                      <span className="gmail">hmend@gmail.com</span>
                    </div>
                  </div>
                  <div className="header-text">
                    <div className="header-icon">
                      <i className="fa fa-home"></i>
                    </div>
                    <div className="header-info">
                      <span className="phone">2022 Willshire Glen,</span>
                      <span className="gmail">Alpharetta,USA</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-xl-4 col-lg-3 col-6 d-block d-md-none d-lg-block">
                <div className="header-left-icon">
                  <a href="#"><i className="fa fa-facebook"></i></a>
                  <a href="#"><i className="fa fa-vimeo"></i></a>
                  <a href="#"><i className="fa fa-tumblr"></i></a>
                  <a href="#"><i className="fa fa-pinterest-p"></i></a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* <!-- main-menu-area-start --> */}
        <div id="header-sticky" className="main-menu-area gray-bg ">
          <div className="container">
            <div className="row">
              <div className=" col-xl-10 col-lg-8">
                <div className="main-menu">
                  <nav>
                    <ul>
                      <li className="active"><Link to='/partner/dashboard'>Dashboard</Link>
                        {/* <ul className="sub-menu"> */}
                        {/* <li><a href="index.html">Home 01</a></li> */}
                        {/* <li><a href="index-2.html">Home 02</a></li>
                          <li><a href="index-3.html">Home 03</a></li>
                          <li><a href="index-4.html">Home 04</a></li> */}
                        {/* </ul> */}
                      </li>
                      <li><Link to="/partner/change-password">Change-password</Link></li>

                      <li><Link to="/partner/view-profile">Profile</Link></li>

                      <li><Link to="/partner/dashboard">Bookings</Link>
                        <ul className="sub-menu">
                          <li>
                            <Link to='/partner/confirm-booking'>Confirmed</Link>
                            <Link to='/partner/complete-booking'>Completed</Link>
                            <Link to='/partner/cancele-booking'>Canceled</Link>
                          </li>
                        </ul>
                      </li>

                      <li><Link onClick={partnerlogout} to="#">Logout</Link></li>

                      {/* <li><Link to="/admin/dashboard">Manage-Admin</Link>
                        <ul className="sub-menu">
                          <li>
                            <Link to='/admin-registration'>Add Admin</Link>
                            <Link to='/admin/view'>View Admin</Link>
                          </li>
                        </ul>
                      </li>
                      <li><Link to="/admin/add-category">Manage-Category</Link>
                        <ul className="sub-menu">
                          <li>
                            <Link to='/admin/add-category'>Add Category</Link>
                            <Link to='/admin/view-category'>View Category</Link>
                          </li>
                        </ul>
                      </li>
                      <li><Link to="/admin/add-subcategory">Manage Sub-Category</Link>
                        <ul className="sub-menu">
                          <li>
                            <Link to='/admin/add-subcategory'>Add sub-Category</Link>
                            <Link to='/admin/view-subcategory'>View Sub-category</Link>
                          </li>
                        </ul>
                      </li> */}


                      {/* <li><a href="project.html">projects</a>
                        <ul className="sub-menu">
                          <li><a href="project-details.html">project-details</a></li>
                        </ul>
                      </li> */}
                      {/* <li><a href="blog.html">blog</a>
                        <ul className="sub-menu">
                          <li><a href="blog-left-sidebar.html">blog-left-sidebar</a></li>
                          <li><a href="blog-right-sidebar.html">blog-right-sidebar</a></li>
                          <li><a href="blog-no-sidebar.html">blog-no-sidebar</a></li>
                          <li><a href="blog-details.html">blog-details</a></li>
                          <li><a href="blog-details-no-sidebar.html">blog-details-no-sidebar</a></li>
                        </ul>
                      </li> */}
                      {/* <li><a href="contact.html">contact</a></li> */}
                    </ul>
                  </nav>
                </div>
              </div>
              {/* <div className=" col-xl-2 col-lg-4">
                <div className="make-appointment">
                  <img src="assets/img/logo/2.png" alt="" />
                  <a href="/admin">Login/Register</a>
                </div>
              </div> */}
              <div className="col-lg-12">
                <div className="mobile-menu"></div>
              </div>
            </div>
          </div>
        </div>
        {/* <!-- main-menu-area-end --> */}
      </header>
    </>
  )
}

export default UserNavbar;