import {useForm} from "react-hook-form";
import axios from "axios";
import {useState, useEffect} from "react";
import {useNavigate} from "react-router-dom";
import {utilityFunctions} from "../../utils/module";
import {Server_URL} from "../../../utils/config";
import {showErrorToast, showSuccessToast} from "../../utils/Toasthelper";
import {Server_URL2} from "../../utils/config";


function About() {
    const [partner, setPartner] = useState([]);

    async function getPartnerData() {
        try {
            const url = Server_URL + "show-all-partner-public";
            const response = await axios.get(url);
            const {error, message, result} = response.data;
            if (error) {
                showErrorToast(message);
            } else {
                const activePartners = result.filter(partner => partner.status === 'active');
                setPartner(activePartners);
            }
        } catch (error) {
            showErrorToast(error.message);
        }
    }

    useEffect(() => {
        getPartnerData();
    }, []);

    return (
        <>
            {/* <!-- breadcrumb-banner-area --> */}
            <div className="breadcrumb-banner-area ptb-120 bg-opacity"
                 style={{backgroundImage: 'url("assets/img/bg/6.jpg")'}}>
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="breadcrumb-text text-center">
                                <h2>about us</h2>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* <!-- breadcrumb-banner-area-end --> */}


            {/* <!-- about-area-start --> */}
            <div className="about-area">
                <div className="container">
                    <div className="row">
                        <div className="col-xl-5 col-lg-6">
                            <div className="about-wrapper">
                                <div className="about-text">
                                    <h2><span>15 years</span> of experience in this business.</h2>
                                    <h4> Bringing Expertise and Care Right to Your CareCall.</h4>
                                    <p>
                                        At CareCall, we’re more than just a service provider; we’re a dedicated partner
                                        in keeping your home running smoothly and comfortably. Our team of experienced
                                        professionals is committed to delivering reliable, efficient, and high-quality
                                        home services tailored to meet your needs. From quick fixes to detailed repairs,
                                        we approach every job with the highest standards of care and expertise, ensuring
                                        peace of mind for you and your family.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-7 col-lg-6">
                            <div className="about-right-wrapper"
                                 style={{backgroundImage: 'url("assets/img/bg/7.png")'}}>
                                <div className="about">
                                    <div className="about-right-text">
                                        <div className="about-right-img">
                                            <img src="assets/img/about/1.png" alt=""/>
                                        </div>
                                        <div className="about-content">
                                            <h2>24/7 Services</h2>
                                        </div>
                                    </div>
                                    <div className="about-right-text">
                                        <div className="about-right-img">
                                            <img src="assets/img/about/2.png" alt=""/>
                                        </div>
                                        <div className="about-content">
                                            <h2>Affordable Price</h2>
                                        </div>
                                    </div>
                                    <div className="about-right-text">
                                        <div className="about-right-img">
                                            <img src="assets/img/about/3.png" alt=""/>
                                        </div>
                                        <div className="about-content">
                                            <h2>Professional HandyMan</h2>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* <!-- about-area-end --> */}

            {/* <!-- action-area-start --> */}
            <div className="action-area bg-opacity ptb-110" style={{backgroundImage: 'url("assets/img/bg/7.jpg")'}}>
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="action-wrapper">
                                <div className="action-text">
                                    <h2>We provide professional services with an amazing team. </h2>
                                    {/* <a href="#">get a quote</a> */}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* <!-- action-area-end --> */}


            {/* <!-- brand-area-start --> */}
            <div className="brand-area ptb-120">
                <div className="container">
                    <div className="section-info text-center mb-70">
                        <h2>Our Clients</h2>
                        <p>They can trust on us since last ten years . </p>
                    </div>
                    <div style={{display: "flex", gap: 40}}>
                        <div className="brand-wrapper">
                            <div className="brand-img">
                                <img src="assets/img/brand/1.png" alt=""/>
                            </div>
                        </div>
                        <div className="brand-wrapper">
                            <div className="brand-img">
                                <img src="assets/img/brand/2.png" alt=""/>
                            </div>
                        </div>
                        <div className="brand-wrapper">
                            <div className="brand-img">
                                <img src="assets/img/brand/3.png" alt=""/>
                            </div>
                        </div>
                        <div className="brand-wrapper">
                            <div className="brand-img">
                                <img src="assets/img/brand/4.png" alt=""/>
                            </div>
                        </div>
                        <div className="brand-wrapper">
                            <div className="brand-img">
                                <img src="assets/img/brand/1.png" alt=""/>
                            </div>
                        </div>
                        <div className="brand-wrapper">
                            <div className="brand-img">
                                <img src="assets/img/brand/4.png" alt=""/>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* <!-- brand-area-end --> */}
        </>
    )
};

export default About;