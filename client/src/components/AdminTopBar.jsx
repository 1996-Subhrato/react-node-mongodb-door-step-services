const AdminTopBar = () => {
  return (
      <div className="header-top-area blue-bg">
          <div className="container">
              <div className="row align-items-center">
                  <div className="col-md-3 col-6 site-branding">
                      <div className="header-logo">
                          <a href="/"><img src="/assets/img/logo/1.png" alt=""/></a>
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
                                  <span className="phone">+91-1234567890</span>
                                  <span className="gmail">demo@email.com</span>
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
  )
}

export default AdminTopBar