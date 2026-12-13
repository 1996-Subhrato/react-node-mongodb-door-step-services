import { useForm } from "react-hook-form";
import axios from "axios";
import { useState, useEffect, useContext } from "react";
// import { FaTrash } from "react-icons/fa";
// import { CiEdit } from "react-icons/ci";
// import Modal from "react-bootstrap/Modal";
// import EditForm from "./users/EditForm";
// import { userContext } from "../App";
import { useNavigate } from "react-router-dom";
import { Server_URL } from "../../../utils/config";
import { utilityFunctions } from "../../../utils/module";
import { showErrorToast, showSuccessToast } from "../../../utils/Toasthelper";


function addCity() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setFocus,
  } = useForm();

  const [state, setState] = useState([]);


  async function viewStateData() {
    try {
      const token = utilityFunctions.getCookieValue('adminAuthToken');
      const url = Server_URL + "view-state";
      const response = await axios.get(url, {
        headers: {
          Authorization: token ? `Bearer ${token}` : ""
        }
      });
      const { error, message } = response.data;
      if (error && message === "SignIn") {
        navigate('/admin-login')
      }
      else if (error) {
        showErrorToast(message);
      } else {
        const { result } = response.data;
        setState(result);
      }
    } catch (error) {
      showErrorToast(error.message);
    }
  }



  const navigate = useNavigate();

  async function onSubmit(data) {
    try {
      const token = utilityFunctions.getCookieValue('adminAuthToken');
      const url = Server_URL + "admin-add-city";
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
    viewStateData();
  }, []);


  return (
    <>
      <div className="container py-5">
        <div className="row">
          <div className="col-md-8 offset-md-2 ">
            <div className="card shadow-lg">
              <div className="card-header bg-dark text-white py-2">
                Admin Add City
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit(onSubmit)}>
                  {/* <form> */}
                  <div className="mb-3">
                    <label htmlFor="stateId"> States</label>
                    <select className="form-select" {...register('stateId', { required: true })} name="stateId" id="stateId" >
                      <option value="">Please Select state</option>
                      {state.map(x => <option key={x._id} value={x._id}>{x.statename}</option>)}
                    </select>
                    {errors.stateId && (
                      <p className="text-danger">This field is required</p>
                    )}
                  </div>
                  <div className="mb-3">
                    <label>City Name </label>
                    <input
                      {...register("cityname", { required: true })}
                      className="form-control"
                      type="text"
                      placeholder="Enter your city Name"
                    ></input>
                    <br />
                    {errors.cityname && (
                      <p className="text-danger">This field is required</p>
                    )}
                  </div>
                  <div className="mb-3">
                    <label>City Pin code </label>
                    <input
                      {...register("pincode", { required: true })}
                      className="form-control"
                      type="text"
                      placeholder="Enter your city pincode"
                    ></input>
                    <br />
                    {errors.pincode && (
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

export default addCity;