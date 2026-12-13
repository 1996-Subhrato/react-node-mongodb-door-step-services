import { useForm } from "react-hook-form";
import axios from "axios";
import { useState, useEffect } from "react";
import Modal from "react-bootstrap/Modal";
import { Link, useNavigate } from "react-router-dom";
import { utilityFunctions } from "../../utils/module";
import { Server_URL, Server_URL2 } from "../../utils/config";
import { showErrorToast, showSuccessToast } from "../../utils/Toasthelper";



function UserMyOrders() {

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setFocus,
  } = useForm();

  const navigate = useNavigate()

  const [booking, setBooking] = useState([])

  async function getbookingdata() {
    try {
      const token = utilityFunctions.getCookieValue('userAuthToken');
      const url = `${Server_URL}user-booking-data`;
      const { data } = await axios.get(url, {
        headers: {
          Authorization: token ? `Bearer ${token}` : ""
        }
      });
      if (data.error) {
        if (data.message === "SignIn") navigate('/user-login');
        else showErrorToast(data.message);
      } else {
        // Filter results to include only bookings with status "confirmed"
        console.log(data.result)
        setBooking(data.result);
      }
    } catch (error) {
      showErrorToast(error.message);
    }
  }


  useEffect(() => {
    getbookingdata();
  }, [])

  async function goMoreDetails(value) {
    navigate("/user/more-details", { state: { value } });
  }


  return (
    <>
      <div className="container">
        <div className="row">
          {booking.map((value, index) => {
            return (
              <div className="col-lg-4 col-md-6" key={index}>
                <div className="service-wrapper mb-30">
                  <div className="service-img">
                    <img src={`${Server_URL2}${value.subcategoryPhoto}`} alt={value.subcategoryName} />
                  </div>
                  <div className="service-text text-center">
                    <div className="service-icon-img">
                      <i className="flaticon-house-icon"></i>
                    </div>
                    <h2 >{value.subcategoryInfo}</h2>
                    <h3>Total: {value.total} </h3>
                    <h4>Status: {value.status}</h4>
                    <Link
                      onClick={(event) => {
                        event.preventDefault(); // Prevent default link behavior
                        goMoreDetails(value); // Call your function
                      }}
                    >read more</Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </>
  );
}

export default UserMyOrders;