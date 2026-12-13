import { useForm } from "react-hook-form";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { utilityFunctions } from "../../../utils/module";
import { Server_URL } from "../../../utils/config";
import { showErrorToast, showSuccessToast } from "../../../utils/Toasthelper";

function BookingDetails() {
  const { register, handleSubmit, formState: { errors }, reset, setFocus } = useForm();
  const navigate = useNavigate();
  const location = useLocation();
  const bookingData = location.state?.value;

  if (!bookingData) return <div>No booking data available</div>;

  return (
    <div className="container my-5">
      <div className="col-md-9">
        {/* Partner Details Section */}
        <h3 className="text-start"><b>Partner Details</b></h3>
        <table className="table">
          <tbody>
            <tr><th className="text-end">Name :</th><td>{bookingData.partnerName}</td></tr>
            <tr><th className="text-end">Email :</th><td>{bookingData.partnerEmail}</td></tr>
            <tr><th className="text-end">Mobile :</th><td>{bookingData.partnerMobile}</td></tr>
          </tbody>
        </table>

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
      </div>
    </div>
  );
}

export default BookingDetails;
