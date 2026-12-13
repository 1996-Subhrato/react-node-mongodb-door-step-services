import { useForm } from "react-hook-form";
import axios from "axios";
import { Server_URL } from "../../../utils/config";
import { useNavigate } from "react-router-dom";
import { showErrorToast, showSuccessToast } from "../../../utils/Toasthelper";
import { FaEnvelope } from 'react-icons/fa';
import { Container, Row, Col } from 'react-bootstrap';

function AdminForgetPassword() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm();

  const onSubmit = async (data) => {
    try {
      const url = `${Server_URL}admin-forgot-password`;
      const response = await axios.post(url, { email: data.email });
      const { error, message } = response.data;

      if (error) {
        showErrorToast(message);
      } else {
        showSuccessToast(message || "OTP sent successfully");
        localStorage.setItem('email', data.email);
        navigate("/admin-verify-otp");
        reset();
      }
    } catch (e) {
      showErrorToast(e.response?.data?.message || e.message);
    }
  };

  return (
    <Container fluid className="d-flex justify-content-center align-items-center min-vh-100" style={styles.background}>
      <Row className="w-100 d-flex justify-content-center align-items-center">
        <Col md={8} lg={6} className="d-flex justify-content-center align-items-center">
          <div style={styles.formContainer}>
            <h3 className="text-center mb-4" style={styles.headerText}>Forgot password</h3>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="mb-3">
                <div className="input-group">
                  <span className="input-group-text" style={styles.iconContainer}><FaEnvelope /></span>
                  <input
                    {...register("email", { required: true })}
                    className="form-control"
                    type="email"
                    placeholder="Email ID"
                    style={styles.input}
                  />
                </div>
                {errors.email && <p className="text-danger">This field is required</p>}
              </div><br />
              <button type="submit" disabled={isSubmitting} className="btn w-100" style={styles.button}>
                {isSubmitting ? "Sending..." : "Send OTP"}
              </button>
            </form>
          </div>
        </Col>
      </Row>
    </Container>
  );
}

const styles = {
  background: {
    background: 'linear-gradient(135deg, #193e40, #132e4f)',
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  formContainer: {
    backgroundColor: 'rgba(0, 40, 72)',
    borderRadius: '10px',
    padding: '60px 40px',
    width: '100%',
    maxWidth: '500px',
    backdropFilter: 'blur(10px)',
    boxShadow: '0px 4px 15px rgba(0, 0, 0, 0.2)',
  },
  headerText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: '28px',
  },
  iconContainer: {
    backgroundColor: '#FFFFFF',
    border: 'none',
  },
  input: {
    border: 'none',
    paddingLeft: '10px',
    fontSize: '16px',
  },
  button: {
    background: 'linear-gradient(135deg, #4E54C8, #132e4f)',
    color: '#FFFFFF',
    border: 'none',
    padding: '12px',
    fontSize: '18px',
  },
};

export default AdminForgetPassword;
