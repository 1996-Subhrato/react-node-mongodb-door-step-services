import {useForm} from "react-hook-form";
import axios from "axios";
import {useState, useEffect, useContext} from "react";
// import { FaTrash } from "react-icons/fa";
// import { CiEdit } from "react-icons/ci";
// import Modal from "react-bootstrap/Modal";
// import EditForm from "./users/EditForm";
// import { userContext } from "../App";
import {useNavigate} from "react-router-dom";
import {utilityFunctions} from "../../utils/module";
import {Server_URL} from "../../../utils/config";
import {toast} from "react-toastify";
import {showErrorToast, showSuccessToast} from "../../utils/Toasthelper";


function PartnerRegister() {
    const {
        register,
        handleSubmit,
        formState: {errors},
        reset,
        setFocus,
    } = useForm();


    const navigate = useNavigate();

    const [category, setCategory] = useState([]);

    const [subcategory, setSubcategory] = useState([]);

    async function ReadCategory() {
        const url = Server_URL + "view-category-partner"
        const response = await axios.get(url);
        // console.log(response.data);

        const {error, message} = response.data
        if (error) {
            // alert(message);
            showErrorToast(message);
        } else {
            const {result} = response.data
            // console.log(result)
            setCategory(result)
        }
    }

    async function ReadSubCategory(catId) {
        // console.log(catId)
        const url = Server_URL + "manage-subcategory/" + catId
        const response = await axios.get(url);
        // console.log(response.data);

        const {error, message} = response.data
        if (error) {
            showErrorToast(message);
        } else {
            const {result} = response.data
            // console.log(result)
            setSubcategory(result)
        }
    }

    const [state, setState] = useState([]);

    const [city, setCity] = useState([]);

    async function getStateData() {
        try {
            const url = Server_URL + "partner-view-state";
            const response = await axios.get(url);
            const {error, message} = response.data;
            if (error) {
                showErrorToast(message);
            } else {
                const {result} = response.data;
                setState(result);
            }
            // }
        } catch (error) {
            showErrorToast(error.message);
        }
    }

    useEffect(() => {
        ReadCategory();
        getStateData();
    }, []);

    async function ReadCity(catId) {
        // console.log(catId)
        const url = Server_URL + "partner-view-city/" + catId
        const response = await axios.get(url);
        // console.log(response.data);

        const {error, message} = response.data
        if (error) {
            showErrorToast(message);
        } else {
            const {result} = response.data
            // console.log(result)
            setCity(result)
        }
    }

    async function onSubmit(data) {
        try {
            console.log(data)
            const url = Server_URL + "manage-partner";
            const response = await axios.post(url, data);
            // console.log(response.data);
            const {error, message} = response.data;
            if (error) {
                showSuccessToast(message);
            } else {
                reset();
                showSuccessToast(message);
                navigate('/partner-login');
            }
        } catch (error) {
            // console.log(error.message);
            showErrorToast(error.message);
        }
    }

    return (
        <>
            <div className="container py-5">
                <div className="row">
                    <div className="col-md-8 offset-md-2 ">
                        <div className="card shadow-lg">
                            <div className="card-header bg-dark text-white py-2">
                                Create Partner Account
                            </div>

                            <div className="card-body">
                                <form onSubmit={handleSubmit(onSubmit)}>
                                    <div className="mb-3">
                                        <label>FullName </label>
                                        <input
                                            {...register("fullName", {required: true})}
                                            className="form-control"
                                            type="text"
                                            placeholder="Enter your FullName"
                                        ></input>
                                        <br/>
                                        {errors.fullName && (
                                            <p className="text-danger">This field is required</p>
                                        )}
                                    </div>

                                    <div className="mt-2 mb-3">
                                        <label>Email</label>
                                        <input
                                            {...register("email", {required: true})}
                                            className="form-control"
                                            type="email"
                                            placeholder="Enter your Email"
                                        ></input>
                                        <br/>
                                        {errors.email && (
                                            <p className="text-danger">This field is required</p>
                                        )}
                                    </div>

                                    <div className="mt-2 mb-3">
                                        <label>Password</label>
                                        <input
                                            {...register("password", {required: true})}
                                            className="form-control"
                                            type="password"
                                            placeholder="Enter your Password"
                                        ></input>
                                        <br/>
                                        {errors.password && (
                                            <p className="text-danger">This field is required</p>
                                        )}
                                    </div>

                                    <div className="mt-2 mb-3">
                                        <label>Mobile Number</label>
                                        <input
                                            {...register("mobile", {required: true})}
                                            className="form-control"
                                            type="tel"
                                            placeholder="Enter your Mobile Number"
                                        ></input>
                                        <br/>
                                        {errors.mobile && (
                                            <p className="text-danger">This field is required</p>
                                        )}
                                    </div>

                                    <div className="mt-2 mb-3">
                                        <label htmlFor="state">States</label> <br/>
                                        <select className="form-control" {...register('state', {required: true})}
                                                onChange={(e) => ReadCity(e.target.value)} name="state">
                                            <option value="">Please Select State</option>
                                            {state.map(x =>
                                                <option key={x._id} value={x._id}>{x.statename}</option>
                                            )}
                                        </select>
                                    </div>

                                    <div className="mt-2 mb-3">
                                        {city && <>
                                            <label htmlFor="city">City</label> <br/>
                                            <select className="form-control" {...register('city', {required: true})}
                                                    name="city">
                                                <option value="">Please Select City</option>
                                                {city.map(x =>
                                                    <option key={x._id} value={x._id}>
                                                        {x.cityname}
                                                    </option>
                                                )}
                                            </select>
                                        </>}
                                    </div>

                                    <div className="mt-2 mb-3">
                                        <label htmlFor="category">Category</label> <br/>
                                        <select className="form-control" {...register('category', {required: true})}
                                                onChange={(e) => ReadSubCategory(e.target.value)} name="category">
                                            <option value="">Please Select Category</option>
                                            {category.map(x =>
                                                <option key={x._id} value={x._id}>{x.categoryname}</option>
                                            )}
                                        </select>
                                    </div>

                                    <div className="mt-2 mb-3">
                                        {subcategory && <>
                                            <label htmlFor="">Sub-Category</label> <br/>
                                            <select
                                                className="form-control" {...register('subcategory', {required: true})}
                                                name="subcategory">
                                                <option value="">Please Select Sub-Category</option>
                                                {subcategory.map(x =>
                                                    <option key={x._id} value={x._id}>
                                                        {x.subcategory}
                                                    </option>
                                                )}
                                            </select>
                                        </>}
                                    </div>

                                    {/*<div className="mb-3">*/}
                                    {/*    <label htmlFor="status">status</label>*/}
                                    {/*    <select className="form-select" {...register('status', {required: true})}*/}
                                    {/*            name="status" id="status">*/}
                                    {/*        <option value="">Please select status</option>*/}
                                    {/*        <option value="In-active">In-active</option>*/}
                                    {/*    </select>*/}
                                    {/*    {errors.subcategory && (*/}
                                    {/*        <p className="text-danger">This field is required</p>*/}
                                    {/*    )}*/}
                                    {/*</div>*/}

                                    <div className="mb-3">
                                        <label>Start Time (in hours):</label>
                                        <input
                                            {...register("starttime", {required: true})}
                                            className="form-control"
                                            type="time" step="1"
                                            placeholder="Enter start-Time"
                                        ></input>
                                        <br/>
                                        {errors.starttime && (
                                            <p className="text-danger">This field is required</p>
                                        )}
                                    </div>

                                    <div className="mb-3">
                                        <label>End Time (in hours):</label>
                                        <input
                                            {...register("endtime", {required: true})}
                                            className="form-control"
                                            type="time" step="1"
                                            placeholder="Enter End-Time"
                                        ></input>
                                        <br/>
                                        {errors.endtime && (
                                            <p className="text-danger">This field is required</p>
                                        )}
                                    </div>

                                    <div className="mb-3">
                                        <label>Slot Amount</label>
                                        <input
                                            {...register("price", {required: true})}
                                            className="form-control"
                                            type="number"
                                            placeholder="Enter per-Hour price"
                                        ></input>
                                        <br/>
                                        {errors.price && (
                                            <p className="text-danger">This field is required</p>
                                        )}
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Address</label>
                                        <textarea {...register('address')} className="form-control shadow"></textarea>
                                        {errors.address && (
                                            <p className="text-danger">This field is required</p>
                                        )}
                                    </div>

                                    <button className="btn btn-success mt-2">Register</button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <hr/>
        </>
    );
}

export default PartnerRegister;