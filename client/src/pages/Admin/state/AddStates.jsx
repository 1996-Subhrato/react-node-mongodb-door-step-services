import { useForm } from "react-hook-form";
import axios from "axios";
import { useState, useEffect, useContext } from "react";
// import { FaTrash } from "react-icons/fa";
// import { CiEdit } from "react-icons/ci";
// import Modal from "react-bootstrap/Modal";
// import EditForm from "./users/EditForm";
// import { userContext } from "../App";
// import { useNavigate } from "react-router-dom";
import { Server_URL } from "../../../utils/config";
import { utilityFunctions } from "../../../utils/module";
import { showErrorToast, showSuccessToast } from "../../../utils/Toasthelper";


function addState() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setFocus,
  } = useForm();


  // const navigate = useNavigate();

  async function onSubmit(data) {
    try {
      // console.log(data)
      const token = utilityFunctions.getCookieValue('adminAuthToken');
      const url = Server_URL + "manage-add-state";
      const response = await axios.post(url, data, {
        headers: {
          Authorization: token ? `Bearer ${token}` : ""
        }
      });
      // console.log(response.data);
      const { error, message } = response.data;
      if (error) {
        showErrorToast(message);
      } else {
        reset();
        showSuccessToast(message);
        // navigate('/admin-login');
      }
    } catch (error) {
      showErrorToast(error.message);
    }
  }


  useEffect(() => {
    setFocus('Statename')
  }, []);

  return (
    <>
      <div className="container py-5">
        <div className="row">
          <div className="col-md-8 offset-md-2 ">
            <div className="card shadow-lg">
              <div className="card-header bg-dark text-white py-2">
                Admin Add State
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit(onSubmit)}>
                  {/* <form> */}
                  <div className="mb-3">
                    <label>State Name </label>
                    <input
                      {...register("statename", { required: true })}
                      className="form-control"
                      type="text"
                      placeholder="Enter your State Name"
                    ></input>
                    <br />
                    {errors.statename && (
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

export default addState;