import { useForm } from "react-hook-form";
import axios from "axios";
import { Server_URL } from "../../../utils/config";
import { useNavigate } from "react-router-dom";
import { showErrorToast, showSuccessToast } from "../../../utils/Toasthelper";

function PartnerForgetPassword() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm();

  const onSubmit = async (data) => {
    try {
      const url = `${Server_URL}partner-forgot-password`;
      const response = await axios.post(url, { email: data.email });
      const { error, message } = response.data;

      if (error) {
        showErrorToast(message);
      } else {
        showSuccessToast(message || "OTP sent successfully");
        localStorage.setItem('email', data.email);
        navigate("/partner-verify-otp");
        reset();
      }
    } catch (e) {
      showErrorToast(e.response?.data?.message || e.message);
    }
  };

  return (
    <div className="container py-5">
      <h3 style={{ textAlign: 'center' }}>Partner Forget Password</h3>
      <div className="row">
        <div className="col-md-8 offset-md-2">
          <div className="card shadow-lg">
            <div className="card-body">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    {...register("email", { required: true })}
                    className="form-control"
                    type="email"
                    placeholder="Enter your registered email"
                  />
                  {errors.email && <span className="text-danger">This field is required</span>}
                </div>
                <button type="submit" disabled={isSubmitting} className="btn btn-primary w-100">
                  {isSubmitting ? "Sending..." : "Send OTP"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PartnerForgetPassword;
