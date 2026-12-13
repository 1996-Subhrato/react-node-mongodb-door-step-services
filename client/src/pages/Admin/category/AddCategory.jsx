import { useForm } from "react-hook-form";
import axios from "axios";
import { useState, useEffect, useContext } from "react";
// import { FaTrash } from "react-icons/fa";
// import { CiEdit } from "react-icons/ci";
// import Modal from "react-bootstrap/Modal";
// import EditForm from "./users/EditForm";
// import { userContext } from "../App";
// import { useNavigate } from "react-router-dom";
import { utilityFunctions } from "../../../utils/module";
import { Server_URL } from "../../../utils/config";
import { showErrorToast, showSuccessToast } from "../../../utils/Toasthelper";


function AddCategory() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setFocus,
  } = useForm();


  // const navigate = useNavigate();

  async function submitCategory(data) {
    try {
      // console.log(data);
      const token = utilityFunctions.getCookieValue('adminAuthToken');
      // console.log(token)
      const url = Server_URL + "manage-category";
      const response = await axios.post(url, data, {
        headers: {
          Authorization: token ? `Bearer ${token}` : ""
        }
      });
      // console.log(response.data);
      const { error, message } = response.data;
      if (error && message === "SignIn") {

      }
      else if (error) {
        showErrorToast(message);
      } else {
        reset();
        showSuccessToast(message);
      }
    } catch (error) {
      showErrorToast(error.message);
    }
  }


  useEffect(() => {
    setFocus('categoryname')
  }, []);

  return (
    <>
      <div className="container py-5">
        <div className="row">
          <div className="col-md-8 offset-md-2 ">
            <div className="card shadow-lg">
              <div className="card-header bg-dark text-white py-2">
                Add Category
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit(submitCategory)}>
                  {/* <form> */}
                  <div className="mb-3">
                    <label>Category Name </label>
                    <input
                      {...register("categoryname", { required: true })}
                      className="form-control"
                      type="text"
                      placeholder="Enter your Category name"
                    ></input>
                    <br />
                    {errors.categoryname && (
                      <p className="text-danger">This field is required</p>
                    )}
                  </div>
                  <div className="mb-3">
                    <label>Description</label>
                    <input
                      {...register("description", { required: true })}
                      className="form-control"
                      type="text"
                      placeholder="Enter your description"
                    ></input>
                    <br />
                    {errors.description && (
                      <p className="text-danger">This field is required</p>
                    )}
                  </div>
                  <div className="mb-3">
                    <label>Brief description</label>
                    <textarea {...register('briefDescription')} rows="5" className="form-control shadow"></textarea>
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

      <hr />
    </>
  );
}

export default AddCategory;