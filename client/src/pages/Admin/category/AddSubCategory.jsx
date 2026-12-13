import {useForm} from "react-hook-form";
import axios from "axios";
import {useState, useEffect, useContext} from "react";
// import { FaTrash } from "react-icons/fa";
// import { CiEdit } from "react-icons/ci";
// import Modal from "react-bootstrap/Modal";
// import EditForm from "./users/EditForm";
// import { userContext } from "../App";
// import { useNavigate } from "react-router-dom";
import {utilityFunctions} from "../../../utils/module";
import {Server_URL} from "../../../utils/config";
import {showErrorToast, showSuccessToast} from "../../../utils/Toasthelper";


function AddSubCategory() {
    const {
        register,
        handleSubmit,
        formState: {errors},
        reset,
        setFocus,
    } = useForm();


    // const navigate = useNavigate();

    const [category, setCategory] = useState([]);


    async function getCategory() {
        try {
            const token = utilityFunctions.getCookieValue('adminAuthToken');
            const url = Server_URL + "manage-category";
            const response = await axios.get(url, {
                headers: {
                    Authorization: token ? `Bearer ${token}` : ""
                }
            });
            // console.log(headers);
            const {error, message} = response.data;
            if (error && message === "SignIn") {

            } else if (error) {
                showErrorToast(message);
            } else {
                const {result} = response.data;
                setCategory(result);
            }
        } catch (error) {
            showErrorToast(error.message);
        }
    }


    async function onSubmit(data) {
        try {
            const token = utilityFunctions.getCookieValue('adminAuthToken');
            const url = Server_URL + "manage-subcategory";
            const response = await axios.post(url, data, {
                headers: {
                    Authorization: token ? `Bearer ${token}` : ""
                }
            });
            // console.log(response.data);
            const {error, message} = response.data;
            if (error && message === "SignIn") {

            } else if (error) {
                showErrorToast(message);
            } else {
                reset();
                showSuccessToast(message)
            }
        } catch (error) {
            showErrorToast(error.message);
        }
    }


    useEffect(() => {
        getCategory()
    }, []);

    return (
        <>
            <div className="container py-5">
                <div className="row">
                    <div className="col-md-8 offset-md-2 ">
                        <div className="card shadow-lg">
                            <div className="card-header bg-dark text-white py-2">
                                Add Sub-Category
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleSubmit(onSubmit)}>
                                    <div className="mb-3">
                                        <label htmlFor="category">Select Category</label>
                                        <select className="form-select" {...register('category', {required: true})}
                                                name="category" id="category">
                                            <option value="">Please Select Category</option>
                                            {category.map(x => <option key={x._id}
                                                                       value={x._id}>{x.categoryname}</option>)}
                                        </select>
                                        {errors.category && (
                                            <p className="text-danger">This field is required</p>
                                        )}
                                    </div>

                                    <div className="mb-3">
                                        <label>Sub-Category Name</label>
                                        <input
                                            {...register("subcategory", {required: true})}
                                            className="form-control"
                                            type="text"
                                            placeholder="Enter your sub-Category name"
                                        ></input>
                                        {errors.subcategory && (
                                            <p className="text-danger">This field is required</p>
                                        )}
                                    </div>

                                    <div className="mb-3">
                                        <label>Brief description</label>
                                        <textarea {...register('briefDescription')} rows="5"
                                                  className="form-control shadow"></textarea>
                                        {errors.briefDescription && (
                                            <p className="text-danger">This field is required</p>
                                        )}
                                    </div>
                                    <button className="btn btn-success mt-2">Add</button>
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

export default AddSubCategory;