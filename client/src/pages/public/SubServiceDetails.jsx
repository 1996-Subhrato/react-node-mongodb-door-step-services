import {useForm} from "react-hook-form";
import axios from "axios";
import {useState, useEffect, useContext} from "react";
import {useNavigate} from "react-router-dom";
import {utilityFunctions} from "../../utils/module";
import {Server_URL, Server_URL2} from "../../../utils/config";
import {showErrorToast, showSuccessToast} from "../../utils/Toasthelper";
import {Link} from "react-router-dom";
import {useLocation} from 'react-router-dom';
import React from 'react';
import {Container, Row, Col, Button} from 'react-bootstrap';
import {FaUserCheck, FaHeadset, FaShieldAlt, FaThumbsUp, FaDollarSign} from 'react-icons/fa';
import './ServiceDescription.css';

function ViewParticularPartner() {
    const {
        register,
        handleSubmit,
        formState: {errors},
        reset,
        setFocus,
    } = useForm();

    const location = useLocation();
    const id = location.state?.id;

    const navigate = useNavigate();

    const [particularpartner, setParticularpartner] = useState([]);
    const [subcategory, setSubcategory] = useState([]);

    async function getSubcategoryData() {
        try {
            // console.log(id)
            const url = Server_URL + "view-subcategory-data/" + id;
            const response = await axios.get(url);
            // console.log(response);
            const {error, message} = response.data;
            if (error) {
                showErrorToast(message);
            } else {
                const {result} = response.data;
                // console.log(result)
                setSubcategory(result);
                // console.log(particularsubcategory)
            }
        } catch (error) {
            showErrorToast(error.message);
        }
    }

    useEffect(() => {
        getSubcategoryData();
    }, []);

    async function getParticularPartner() {
        try {
            const url = Server_URL + "view-particular-partner/" + id;
            const response = await axios.get(url);
            // console.log(response);

            const {error, message} = response.data;
            if (error) {
                showErrorToast(message);
            } else {
                const {result} = response.data;
                const activePartners = result.filter(partner => partner.status.toLowerCase() === 'active');
                setParticularpartner(activePartners);
            }
            // }
        } catch (error) {
            showErrorToast(error.message);
        }
    }

    useEffect(() => {
        getParticularPartner();
    }, []);

    async function sendPartnerId(pid) {
        navigate('/partner-detail', {state: {pid}});
    }

    return (
        <>
            {/* Breadcrumb */}
            <div className="breadcrumb-banner-area ptb-120 bg-opacity"
                 style={{backgroundImage: 'url("assets/img/bg/6.jpg")'}}>
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="breadcrumb-text text-center">
                                <h2>sub-service details</h2>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {subcategory?.map((value, index) => {
                return (
                    <Container className="service-description my-5" key={index}>
                        <Row className="align-items-center mb-5">
                            <Col md={5} className="text-center">
                                <div className="image-container">
                                    <img
                                        src={`${Server_URL2}${value.photo}`}
                                        alt={value.subcategory}
                                        className="service-image"
                                    />
                                    <div className="overlay-circle large-circle"></div>
                                </div>
                            </Col>

                            <Col md={7}>
                                <h1>Service: {value.subcategory}</h1>
                                <p><b>Details</b>: <br/>{value.description}</p>
                            </Col>
                        </Row>

                        <br/>
                        <br/>
                        <br/>

                        {/* Quality Work Section */}
                        <Row className="align-items-center">
                            <Col md={5} className="text-center">
                                <div className="image-container">
                                    <img
                                        src="/qualitywork.jpg"
                                        alt="Quality Work"
                                        className="service-image"
                                    />

                                    <div className="overlay-circle small-circle"></div>
                                </div>
                            </Col>
                            <Col md={7}>
                                <h2>Quality Work Every Time</h2>
                                <ul>
                                    <li>
                                        Quality is our commitment. We take pride in providing meticulous attention to
                                        detail on every project, ensuring your home is serviced with the utmost care.
                                    </li>
                                </ul>
                                <div className="quality-info mt-5">
                                    <h4>Why Choose Us</h4>
                                    <ul className="quality-list">
                                        <li><FaUserCheck className="icon"/> Connects you to Verified and Trained
                                            Technicians
                                        </li>
                                        <li><FaHeadset className="icon"/> Offers Impeccable Customer Support</li>
                                        <li><FaShieldAlt className="icon"/> Guarantees Secure Transactions</li>
                                        <li><FaThumbsUp className="icon"/> Provides High-quality, Reliability, and
                                            Safety
                                        </li>
                                        <li><FaDollarSign className="icon"/> Ensures Cost-effectiveness</li>
                                    </ul>
                                </div>
                            </Col>
                        </Row>
                    </Container>
                )
            })}

            <br/>
            <br/>

            {/* Partners */}
            <div className="our-service-area pb-90">
                <div className="container">
                    <div className="section-title mb-60 text-center"
                         style={{backgroundImage: "url('assets/img/logo/section.png')"}}>
                        <h4>Service</h4>
                        <h2>Partners</h2>
                    </div>

                    <div className="row">
                        {particularpartner?.map((value, index) => {
                            return (
                                <div className="col-lg-4 col-md-6" key={index}>
                                    <div className="service-wrapper mb-30">
                                        <div className="service-img text-center">
                                            <img src={`${Server_URL2}${value.photo}`} alt={value.fullname}
                                                 style={{height: '150px', width: '150px'}}
                                            />
                                        </div>

                                        <div className="service-text text-center">
                                            <br/><br/>

                                            <h1 className="mb-0">{value.fullname}</h1>
                                            <p className="mb-3 text-muted" style={{fontSize: '10px'}}>
                                                {value.subcategoryInfo}
                                            </p>
                                            <p style={{fontSize: '13px', color: '#FF6600'}}>
                                                &#x20b9; {value.price} (Per-Hour)
                                            </p>

                                            <Link to=""
                                                  onClick={(event) => {
                                                      event.preventDefault(); // Prevent default link behavior
                                                      sendPartnerId(value._id); // Call your function
                                                  }}
                                            >
                                                read more
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </>
    );
}

export default ViewParticularPartner;
