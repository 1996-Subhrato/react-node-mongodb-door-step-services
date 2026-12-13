import {useForm} from "react-hook-form";
import axios from "axios";
import {useState, useEffect, useContext} from "react";
import {useNavigate} from "react-router-dom";
import {utilityFunctions} from "../../utils/module";
import {Server_URL, Server_URL2} from "../../utils/config";
import {showErrorToast, showSuccessToast} from "../../utils/Toasthelper";
import {Link} from "react-router-dom";
import {MdOutlineWash} from "react-icons/md";


function PublicHome() {
    const {
        register,
        handleSubmit,
        formState: {errors},
        reset,
        setFocus,
    } = useForm();

    const navigate = useNavigate();
    const [category, setCategory] = useState([]);

    async function getCategory() {
        try {
            const url = Server_URL + "view-category-partner";
            const response = await axios.get(url);
            // console.log(headers);
            const {error, message} = response.data;
            if (error) {
                showErrorToast(message);
            } else {
                const {result} = response.data;
                setCategory(result);
            }
            // }
        } catch (error) {
            showErrorToast(error.message);
        }
    }

    async function sendCategoryId(id) {
        navigate('/particular-subcategory', {state: {id}});
    }

    async function sendCategoryIdfordetails(cid) {
        console.log(cid)
        navigate('/category-details', {state: {cid}});
    }

    useEffect(() => {
        getCategory();
        // CheckLogin();
    }, []);

    return (
        <>
            {/* Slider */}
            <div className="slider-area">
                <div className="slider-wrapper ptb-250" style={{backgroundImage: "url('assets/img/slider/1.jpg')"}}>
                    <div className="container">
                        <div className="row">
                            <div className="col-xl-6 col-lg-8 pr-0">
                                <div className="slider-text">
                                    <h2 className="cd-headline loading-bar">The most targetted repair
                                        <span className="cd-words-wrapper">
                                          <b className="is-visible">theme.</b>
                                          <b>company.</b>
                                          <b>man.</b>
                                        </span>
                                    </h2>

                                    <div className="slider-info">
                                        <p>Lorem ipsum dolor sit amet, consectetur adipisicing elit, seddoi dmj iusmod
                                            tempor incididunt ut labore.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* We Are Professional & Carefully Home Services. */}
            <div className="home-service-area gray-bg py-5">
                <div className="row py-5">
                    <div className="col-lg-6 p-0">
                        <div className="home-service-wrapper ptb-120"
                             style={{backgroundImage: "url('assets/img/service/1.jpg')"}}>
                            <div className="home-content">
                                <h3>Helping centers 24/7 <samp> <br></br></samp> hours open.</h3>
                                <div className="content">
                                    <h4>Contact Us :</h4>
                                    <p>+00 0000 0000 <samp> <br></br></samp> CareCall@gmail.com</p>
                                </div>
                            </div>

                        </div>
                    </div>
                    <div className="col-lg-6 p-0">
                        <div className="home-area-right">
                            <div className="home-section">
                                <h3>We Are Professional & Carefully Home Services.</h3>
                                <div className="homes-info">
                                    <p>Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor
                                        incidid ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
                                        exercitation ullamco laboris nisi ut aliquip ex ea commodo</p>
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-md-6">
                                    <div className="home-wrapper mb-20">
                                        <div className="home-text">
                                            <p>Lorem ipsum dolor sit amet consect adipisicing elit sed. </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="home-wrapper mb-20">
                                        <div className="home-text">
                                            <p>Lorem ipsum dolor sit amet consect adipisicing elit sed. </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6 mb-20">
                                    <div className="home-wrapper">
                                        <div className="home-text">
                                            <p>Lorem ipsum dolor sit amet consect adipisicing elit sed. </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6 mb-20">
                                    <div className="home-wrapper">
                                        <div className="home-text">
                                            <p>Lorem ipsum dolor sit amet consect adipisicing elit sed. </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Service Types */}
            <div className="our-service-area pt-120 pb-90">
                <div className="container">
                    <div className="section-title mb-60 text-center"
                         style={{backgroundImage: "url('assets/img/logo/section.png')"}}>
                        <h4>Our</h4>
                        <h2>Service Types</h2>
                    </div>

                    <div className="row">
                        {(category.slice(0, 3)).map((value, index) => {
                            return (
                                <div className="col-lg-3 col-md-6" key={index}>
                                    <div className="service-wrapper mb-30">
                                        <div className="service-img text-center">
                                            <img
                                                src={`${Server_URL2}${value.photo}`}
                                                alt={value.categoryname}
                                                style={{width: '150px', height: '150px'}}
                                            />
                                        </div>
                                        <div className="service-text text-center">
                                            <div className="service-icon-img" style={{visibility: 'hidden'}}>
                                                <i className="flaticon-house-icon"></i>
                                            </div>

                                            <h2 onClick={() => sendCategoryId(value._id)} className="mb-0">
                                                <Link to="">{value.categoryname}</Link>
                                            </h2>

                                            <p className="mb-0 text-muted" style={{fontSize: '11px'}}>
                                                {value.description}
                                            </p>

                                            <Link to=""
                                                onClick={(event) => {
                                                    event.preventDefault(); // Prevent default link behavior
                                                    sendCategoryIdfordetails(value._id); // Call your function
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
                    <div className="pricing-btn d-flex justify-content-center mt-4">
                        <Link to="/all-category" className="btn btn-dark">View All</Link>
                    </div>
                    {/* <Link className="btn btn-primary btn lg btn-center" to="/all-category">View All</Link> */}
                </div>
            </div>

            {/* What Clients Say */}
            <div className="testimonial-1-area pt-120 pb-200 gray-bg">
                <div className="container">
                    <div className="section-title text-center"
                         style={{backgroundImage: "url('assets/img/logo/section.png')"}}>
                        {/* <h4>Testimonial</h4> */}
                        <h2>What Clients Say</h2>
                    </div>
                </div>
            </div>

            {/* Testimonial */}
            <div className="testimonial-area">
                <div className="container">
                    <div className="row">
                        {/* <div className="testimonial-active owl-carousel"> */}
                        <div className="col-md-4">
                            <div className="testimonial-wrapper mb-30">
                                <div className="testimonial-img text-center">
                                    <img src="/assets/img/testimonial/1.jpg" alt=""/>
                                </div>
                                <div className="testimonial-text text-center">
                                    <p>Thank you Care-Call for the best finishing, you have exceeded my expectations and
                                        my whole family appricated for the colours and designs. Thanks for the right
                                        suggestions and work.... </p>
                                    <span>Kanika</span>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="testimonial-wrapper mb-30">
                                <div className="testimonial-img text-center">
                                    <img src="/assets/img/testimonial/2.jpg" alt=""/>
                                </div>
                                <div className="testimonial-text text-center">
                                    <p>Team was very responsive and had knowledged persons. I have taken service for my
                                        3bhk house complete balcony and washrooms Washing work. Workers were very polite
                                        and workaholic. . </p>
                                    <span>Kushi Chaudhary</span>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="testimonial-wrapper mb-30">
                                <div className="testimonial-img text-center">
                                    <img src="/assets/img/testimonial/3.jpg" alt=""/>
                                </div>
                                <div className="testimonial-text text-center">
                                    <p>I recently used online Care-Call services and they are very polite and helpful.
                                        The customer service is highly supportive, and the maid working in my house is
                                        well trained and well spoken. ..</p>
                                    <span>Bharti</span>
                                </div>
                            </div>
                        </div>
                        {/* </div> */}
                    </div>
                </div>
            </div>
        </>
    )
};

export default PublicHome;
