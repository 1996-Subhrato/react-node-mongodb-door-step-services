import { useForm } from "react-hook-form";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import axios from "axios";
import { utilityFunctions } from "../../../utils/module";
import { Server_URL } from "../../../utils/config";
import { showErrorToast, showSuccessToast } from "../../../utils/Toasthelper";

function PartnerBookingDetails() {
  const { register, handleSubmit, formState: { errors }, reset, setFocus } = useForm();
  const navigate = useNavigate();
  const location = useLocation();
  const bookingData = location.state?.value;

  if (!bookingData) return <div>No booking data available</div>;

  async function ChangeStatusCompleted(id) {
    try {
      const data = 'Completed'
      const token = utilityFunctions.getCookieValue('partnerAuthToken');
      const url = Server_URL + "change-status-complete/" + id
      const response = await axios.put(url, data, {
        headers: {
          Authorization: token ? `Bearer ${token}` : ""
        }
      });
      const { error, message } = response.data;
      if (error && message === "SignIn") {
        navigate('/partner-login')
      }
      else if (error) {
        // alert(message);
        showErrorToast(message);
      } else {
        navigate('/partner/confirm-booking')
      }
    } catch (error) {
      showErrorToast(error.message)
    }
  }

  async function ChangeStatusCanceled(id) {
    try {
      const data = 'Canceled'
      const token = utilityFunctions.getCookieValue('partnerAuthToken');
      const url = Server_URL + "change-status-cancle/" + id
      const response = await axios.put(url, data, {
        headers: {
          Authorization: token ? `Bearer ${token}` : ""
        }
      });
      const { error, message } = response.data;
      if (error && message === "SignIn") {
        navigate('/partner-login')
      }
      else if (error) {
        // alert(message);
        showErrorToast(message);
      } else {
        navigate('/partner/confirm-booking')
      }
    } catch (error) {
      showErrorToast(error.message)
    }
  }

  return (
    <div className="container my-5">
      <div className="col-md-9">
        {/* Customer Details Section */}
        <h3 className="text-start"><b>Customer Details</b></h3>
        <table className="table">
          <tbody>
            <tr><th className="text-end">Name :</th><td>{bookingData.userName}</td></tr>
            <tr><th className="text-end">Email :</th><td>{bookingData.userEmail}</td></tr>
            <tr><th className="text-end">Mobile :</th><td>{bookingData.userMobile}</td></tr>
            <tr><th className="text-end">State :</th><td>{bookingData.state}</td></tr>
            <tr><th className="text-end">City :</th><td>{bookingData.city}</td></tr>
          </tbody>
        </table>

        {/* status Section */}
        <h3 className="text-start"><b>Service status</b></h3>
        <table className="table">
          <tbody>
            <tr><th className="text-end">Status :</th><td>{bookingData.status}</td></tr>
          </tbody>
        </table>

        {/* Time Slots Section */}
        <h3 className="text-start"><b>Time Slots</b></h3>
        {bookingData.bookingdetailsInfo && bookingData.bookingdetailsInfo.length > 0 ? (
          <div className="mb-3">
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th className="text-center">Start Time</th>
                  <th className="text-center">End Time</th>
                </tr>
              </thead>
              <tbody>
                {bookingData.bookingdetailsInfo.map((slot, i) => (
                  <tr key={i}>
                    <td className="text-center">{slot.start_time}</td>
                    <td className="text-center">{slot.end_time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No time slots available</p>
        )}
      </div><br />
      {bookingData.status === 'Confirmed' ? (
        <div>
          <button className="btn btn-success mx-3" onClick={() => ChangeStatusCompleted(bookingData._id)}>Completed</button>
          <button className="btn btn-danger" onClick={() => ChangeStatusCanceled(bookingData._id)}>Canceled</button>
        </div>
      ) : null}


    </div>
  );
}

export default PartnerBookingDetails;
