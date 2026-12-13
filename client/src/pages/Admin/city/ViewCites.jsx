import { useForm } from "react-hook-form";
import axios from "axios";
import { useState, useEffect, useContext } from "react";
// import { FaTrash } from "react-icons/fa";
// import { CiEdit } from "react-icons/ci";
// import Modal from "react-bootstrap/Modal";
// import EditForm from "./users/EditForm";
// import { userContext } from "../App";
import { useNavigate } from "react-router-dom";
import { utilityFunctions } from "../../../utils/module";
import { Server_URL } from "../../../utils/config";
import { showErrorToast, showSuccessToast } from "../../../utils/Toasthelper";


function ViewCity() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setFocus,
  } = useForm();

  const [city, setCity] = useState([]);


  async function getCityData() {
    try {
      const token = utilityFunctions.getCookieValue('adminAuthToken');
      const url = Server_URL + "admin-view-city";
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
        // console.log(result)
        setCity(result);
      }
      // }
    } catch (error) {
      showErrorToast(error.message);
    }
  }


  const navigate = useNavigate();


  async function deleteCity(id) {
    try {
      const token = utilityFunctions.getCookieValue('adminAuthToken');
      const url = Server_URL + "admin-delete-city/" + id;
      const res = await axios.delete(url, {
        headers: {
          Authorization: token ? `Bearer ${token}` : ""
        }
      });
      // console.log(headers)
      const { error, message } = res.data;
      if (error && message === "SignIn") {
        navigate('/admin-login')
      }
      else if (error) {
        showErrorToast(message);
      } else {
        showSuccessToast(message);
        getCityData();
      }
    } catch (error) {
      showErrorToast(error.message);
    }
  }

  async function editAdmin(id) {
    try {
      const token = utilityFunctions.getCookieValue('adminAuthToken');
      const url = Server_URL + "manage-admin/" + id;
      const res = await axios.post(url, {
        headers: {
          Authorization: token ? `Bearer ${token}` : ""
        }
      });
      // console.log(res.data)
      const { error, message } = res.data;
      if (error && message === "SignIn") {
        navigate('/admin-login')
      }
      else if (error) {
        showErrorToast(message);
      } else {
        showSuccessToast(message);
        getCityData();
      }
    } catch (error) {
      showErrorToast(error.message);
    }
  }


  useEffect(() => {
    getCityData();

  }, []);

  return (
    <>
      <div className="container my-5">
        <table className="table table-dark">
          <thead>
            <tr>
              <th>state Name</th>
              <th>city Name</th>
              <th>pin code</th>
              <th>Delete</th>
              <th>Edit</th>
            </tr>
          </thead>
          <tbody>
            {city.map((value, index) => {
              return (
                <tr key={index}>
                  <td>
                    {value.stateInfo}
                  </td>
                  <td>
                    {value.cityname}
                  </td>
                  <td>
                    {value.pincode}
                  </td>
                  <td>
                    {
                      <button
                        type="button"
                        onClick={() => deleteCity(value._id)}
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
      <hr />
    </>
  );
}

export default ViewCity;
