import React from 'react';

function ContactUs() {
    return (
        <>
            {/* Breadcrumb */}
            <div className="breadcrumb-banner-area ptb-120 bg-opacity"
                 style={{backgroundImage: 'url(assets/img/bg/6.jpg)'}}>
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="breadcrumb-text text-center">
                                <h2>contact-us</h2>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Form / Location / Phone / Mail */}
            <div className="contact-3-area contact-2 contact-3 pt-120 pb-50">
                <div className="container">
                    <div className="row">
                        {/* Form */}
                        <div className="col-lg-8">
                            <div className="contact-wrapper-3 mb-30">
                                <div className="contact-3-text">
                                    <h3>Leave Us a Message</h3>
                                </div>
                                <form action="https://htmldemo.net/hmend/hmend/assets/mail.php" id="contact-form">
                                    <div className="col-lg-6">
                                        <input name="name" type="text" placeholder="name*"/>
                                    </div>
                                    <div className="col-lg-6">
                                        <input name="email" type="email" placeholder="email*"/>
                                    </div>
                                    <div className="col-lg-12">
                                        <textarea name="message" cols="30" rows="10" placeholder="message"
                                                  id="message"></textarea>
                                    </div>
                                    <button type="submit">send message</button>
                                </form>
                                <p className="form-message"></p>
                            </div>
                        </div>

                        {/* Location / Phone / Mail */}
                        <div className="col-lg-4">
                            <div className="contact-3-right-wrapper mb-30">
                                <div className="contact-3-right-info">
                                    <h3>Contact Us</h3>
                                    <p>Bringing Expertise and Care Right to Your CareCall.</p>
                                </div>
                                <div className="contact-3-address">
                                    <div className="contact-3-icon">
                                        <i className="zmdi zmdi-pin"></i>
                                    </div>
                                    <div className="address-text">
                                        <span className="location">Location :</span>
                                        <span className="USA">House no. 122(c), Amritsar</span>
                                    </div>
                                </div>
                                <div className="contact-3-address">
                                    <div className="contact-3-icon">
                                        <i className="zmdi zmdi-phone"></i>
                                    </div>
                                    <div className="address-text">
                                        <span className="location">phone :</span>
                                        <span className="USA">+00 111 222 333 44</span>
                                    </div>
                                </div>
                                <div className="contact-3-address">
                                    <div className="contact-3-icon">
                                        <i className="zmdi zmdi-email"></i>
                                    </div>
                                    <div className="address-text">
                                        <span className="location">mail :</span>
                                        <span className="USA">CareCall@gmail.com</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/*  Map */}
            <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d13587.38345063905!2d74.81241779862266!3d31.6380704052851!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39196526b773175d%3A0xb78109348cd540b!2sGuru%20Nanak%20Dev%20University%2C%20Amritsar%2C%20Punjab!5e0!3m2!1sen!2sin!4v1744448181830!5m2!1sen!2sin"
                width="100%" height="350" style={{border: 0}} allowFullScreen="" loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"/>
            <br/>
            <br/>
            <br/>
            <br/>
        </>
    );
}

export default ContactUs;
