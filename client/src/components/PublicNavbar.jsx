import {Link} from "react-router-dom";

function PublicNavbar() {
    return (
        <>
            <header>
                {/* Top Header */}
                <div className="header-top-area blue-bg">
                    <div className="container">
                        <div className="row align-items-center">
                            <div className="col-md-3 col-6 site-branding">
                                <div className="header-logo">
                                    <a href="/"><img src="assets/img/logo/1.png" alt=""/></a>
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

                {/* Bottom Header --> */}
                <div id="header-sticky" className="main-menu-area gray-bg ">
                    <div className="container">
                        <div className="row">
                            <div className=" col-xl-10 col-lg-8">
                                <div className="main-menu">
                                    <nav>
                                        <ul>
                                            <li><Link to="/">Home</Link></li>

                                            <li><Link to="/about-us">About Us</Link></li>

                                            <li><Link to="/contact-us">contact</Link></li>

                                            <li><a href="#">Service provider</a>
                                                <ul className="sub-menu">
                                                    <li><Link to="/partner-registration">Create Account</Link></li>
                                                    <li><Link to="/partner-login">Sign-In</Link></li>
                                                </ul>
                                            </li>
                                        </ul>
                                    </nav>
                                </div>
                            </div>

                            <div className=" col-xl-2 col-lg-4">
                                <div className="make-appointment">
                                    <img src="assets/img/logo/2.png" alt=""/>
                                    <a href="/user-registration">Login/Register</a>
                                </div>
                            </div>

                            <div className="col-lg-12">
                                <div className="mobile-menu"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>
        </>
    )
}

export default PublicNavbar;