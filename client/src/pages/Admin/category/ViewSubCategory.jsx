import {useForm} from "react-hook-form";
import axios from "axios";
import {useState, useEffect, useContext} from "react";
// import { FaTrash } from "react-icons/fa";
// import { CiEdit } from "react-icons/ci";
// import Modal from "react-bootstrap/Modal";
// import EditForm from "./users/EditForm";
// import { userContext } from "../App";
import {useNavigate, Link} from "react-router-dom";
import {utilityFunctions} from "../../../utils/module";
import {Server_URL, Server_URL2} from "../../../utils/config";
import {showErrorToast, showSuccessToast} from "../../../utils/Toasthelper";


function ViewSubCategory() {
    const {
        register,
        handleSubmit,
        formState: {errors},
        reset,
        setFocus,
    } = useForm();

    const navigate = useNavigate();
    const [subcategory, setSubcategory] = useState([]);


    async function getSubcategory() {
        try {
            const token = utilityFunctions.getCookieValue('adminAuthToken');
            const url = Server_URL + "manage-subcategory";
            const response = await axios.get(url, {
                headers: {
                    Authorization: token ? `Bearer ${token}` : ""
                }
            });
            // console.log(response.headers.Authorization);
            const {error, message} = response.data;
            if (error && message === "SignIn") {

            } else if (error) {
                showErrorToast(message);
            } else {
                const {result} = response.data;
                setSubcategory(result);
            }
        } catch (error) {
            showErrorToast(error.message);
        }
    }


    async function deleteSubcategory(id) {
        try {
            const token = utilityFunctions.getCookieValue('adminAuthToken');
            const url = Server_URL + "manage-subcategory/" + id;
            const res = await axios.delete(url, {
                headers: {
                    Authorization: token ? `Bearer ${token}` : ""
                }
            });
            // console.log(headers)
            const {error, message} = res.data;
            if (error && message === "SignIn") {

            } else if (error) {
                showErrorToast(message);
            } else {
                showSuccessToast(message);
                getSubcategory();
            }
        } catch (error) {
            showErrorToast(error.message);
        }
    }

    async function editSubcategory(id) {

        navigate('/admin/edit-subcategory', {state: {id}})
    }


    useEffect(() => {
        getSubcategory();

    }, []);

    return (
        <>
            {/* <div className="container my-5">
        <table className="table table-dark">
          <thead>
            <tr>
              <th>Sub-Category </th>
              <th>Category</th>
              <th>Delete</th>
              <th>Edit</th>
            </tr>
          </thead>
          <tbody>
            {subcategory.map((value, index) => {
              return (
                <tr key={index}>
                  <td>
                    {value.subcategory}
                  </td>
                  <td>
                    {value.categoryInfo}
                  </td>
                  <td>
                    {
                      <button
                        type="button"
                        onClick={() => deleteSubcategory(value._id)}
                        className="btn btn-danger btn-sm me-5"
                      >
                        Delete
                      </button>
                    }
                  </td>
                  <td>
                    {
                      <button
                        type="button"
                        onClick={() => editAdmin(value._id)}
                        className="btn btn-danger btn-sm me-5"
                      >
                        Edit
                      </button>
                    }
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <hr /> */}

            <div className="our-service-area pt-120 pb-90">
                <div className="container">
                    <div className="section-title mb-60 text-center"
                         style={{backgroundImage: "url('assets/img/logo/section.png')"}}>
                        <h4>Services</h4>
                        <h2>Sub-Category</h2>
                    </div>
                    <div className="row">
                        {subcategory.map((value, index) => {
                            return (
                                <div className="col-lg-3 col-md-6" key={index}>
                                    <div className="service-wrapper mb-30">
                                        <div className="service-img text-center">
                                            <img src={value.photo ? `${Server_URL2}${value.photo}` : '/category.png'}
                                                 alt={value.categoryname}
                                                 style={{width: '150px', height: '150px'}}
                                            />
                                        </div>
                                        <div className="service-text text-center">
                                            <div className="service-icon-img" style={{visibility: 'hidden'}}>
                                                <i className="flaticon-house-icon"></i>
                                            </div>
                                            <h4 className="mb-0">{value.subcategory}</h4>
                                            <p className="mb-0 text-muted" style={{fontSize: '10px'}}>
                                                {value.categoryInfo}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => deleteSubcategory(value._id)}
                                                className="btn btn-danger my-3"
                                            >
                                                Delete
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => editSubcategory(value._id)}
                                                className="btn btn-danger m-3"
                                            >
                                                Edit
                                            </button>
                                            {/* <a href="service-details.html">read more</a> */}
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

export default ViewSubCategory;
