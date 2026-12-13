import React, {useState, useEffect} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import axios from "axios";
import {showErrorToast, showSuccessToast} from "../../utils/Toasthelper";
import {Server_URL, Server_URL2} from "../../../utils/config";
import {utilityFunctions} from "../../utils/module";
import './PartnerDetail.css';

const PartnerDetail = () => {
    const location = useLocation();
    const id = location.state?.pid;
    const navigate = useNavigate();

    const [partner, setPartner] = useState([]);

    async function getpartnerData() {
        if (!id) return; // Exit if no ID is available
        try {
            const url = `${Server_URL}view-partner-detail/${id}`;
            const response = await axios.get(url);
            const {error, message, result} = response.data;
            if (error) {
                showErrorToast(message);
            } else {
                setPartner(result);
            }
        } catch (error) {
            showErrorToast(error.message);
        }
    }

    useEffect(() => {
        getpartnerData();
    }, [id]); // Include id as dependency to rerun if id changes

    async function BookNow(value) {
        // navigate('/user-login');
        try {
            // console.log(value)
            const token = utilityFunctions.getCookieValue('userAuthToken');
            const url = Server_URL + "user-exist";
            const response = await axios.get(url, {
                headers: {
                    Authorization: token ? `Bearer ${token}` : ""
                }
            });
            const {error, message} = response.data;
            if (error && message === "SignIn") {
                navigate('/user-login');
            } else if (error) {
                showErrorToast(message);
            } else {
                navigate('/user/add-details', {state: {value}})
                // showSuccessToast(message)
            }
        } catch (error) {
            showErrorToast(error.message);
        }
    }

    // Static values to replace missing properties
    const staticServices = ['Plumbing', 'Electrical Work', 'Carpentry'];

    const staticReviews = [
        {user: 'Jane Doe', date: '2023-10-25', comment: 'Excellent service!'},
        {user: 'John Smith', date: '2023-10-20', comment: 'Very professional.'}
    ];

    return (
        <div className="py-5">
            {partner?.map((value, index) => (
                <div className="provider-detail-container" key={index}>
                    <h2 className="text-center mb-5" style={{color: '#FF6600'}}>Partner Information</h2>


                    <div className="row">
                        {/* Personal Details */}
                        <div className="col-md-6">
                            <div className="header-section">
                                <img src={`${Server_URL2}${value.photo}`} alt={value.fullname}
                                     className="provider-photo"/>

                                <div className="provider-info">
                                    <h2>{value.fullname}</h2>
                                    <div className="contact-info">
                                        <span style={{fontSize: '12px'}}>
                                            <strong>Email:</strong> {value.email}
                                        </span>
                                        <br/>
                                        <span style={{fontSize: '12px'}}>
                                            <strong>Phone:</strong> {value.mobile}
                                        </span>
                                        <br/>
                                        <span style={{fontSize: '12px'}}>
                                            <strong>Address:</strong> {value.address || 'No data found'}
                                        </span>
                                        <br/>
                                        <span style={{fontSize: '12px'}}>
                                            <strong>City:</strong> {value.city || 'No data found'}
                                        </span>&nbsp;|&nbsp;
                                        <span style={{fontSize: '12px'}}>
                                            <strong>State:</strong> {value.state || 'No data found'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Service Offered */}
                        <div className="col-md-6">
                            <div className="header-section">
                                <div className="provider-info">
                                    <h2>Service Offered</h2>
                                    <div className="contact-info">

                                    <span style={{fontSize: '12px'}}>
                                        <span><strong>Category:</strong> {value?.categoryName}</span>
                                        <br/>
                                        <span><strong>Sub-Category:</strong> {value?.subcategoryName}</span>
                                        <br/>
                                        <span><strong>Description:</strong> {value?.description}</span>
                                    </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="cta-section">
                        <Link
                            onClick={(event) => {
                                event.preventDefault(); // Prevent default link behavior
                                BookNow(value); // Call your function directly
                            }}
                            className="btn-primary"
                        >
                            Book Service
                        </Link>

                        {/* <Link to="#" className="btn-secondary">Contact Provider</Link> */}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default PartnerDetail;
