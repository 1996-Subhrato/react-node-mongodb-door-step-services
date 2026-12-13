import { useState, useEffect } from 'react';
import Modal from 'react-bootstrap/Modal';
import { useForm } from "react-hook-form";
import { utilityFunctions } from '../../utils/module';
import { Server_URL } from '../../utils/config';
import axios from 'axios';
import { showErrorToast, showSuccessToast } from '../../utils/Toasthelper';
import { useNavigate } from 'react-router-dom';

function PartnerChangePassword() {

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setFocus,
  } = useForm();

  const navigate = useNavigate();

  // const [show, setShow] = useState(false);

  // const handleClose = () => setShow(false);
  // const handleShow = () => setShow(true);

  // function openmodel() {
  //   handleShow();
  // }

  // useEffect(() => {
  //   openmodel();
  // }, []);

  async function onSubmit(data) {
    try {
      console.log(data)
      const token = utilityFunctions.getCookieValue('partnerAuthToken');
      const url = Server_URL + "partner-change-password";
      const res = await axios.put(url, data, {
        headers: {
          Authorization: token ? `Bearer ${token}` : ""
        }
      });
      console.log(res.data);
      const { error, message } = res.data;
      if (error) {
        showErrorToast(message);
      } else {
        reset();
        showSuccessToast(message);
        // navigate('/partner-login')
      }
    } catch (error) {
      showErrorToast(error.message);
    }
  }

  return (
    <>

      <div className="container py-5">
        <div className="row">
          <div className="col-md-8 offset-md-2 ">
            <div className="card shadow-lg">
              <div className="card-header bg-dark text-white py-2">
                Change Password
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="mb-1">
                    <label className='form-label'>Current password</label>
                    <input
                      {...register("currentpassword", { required: true })}
                      className="form-control"
                      // autoComplete="off"
                      type="password"
                      placeholder="Enter your current password"
                    ></input>
                    <br />
                    {errors.currentpassword && (
                      <p className="text-danger">This field is required</p>
                    )}
                  </div>
                  <div className="mb-2">
                    <label>New Password</label>
                    <input
                      {...register("password", { required: true })}
                      className="form-control"
                      type="password"
                      placeholder="Enter your new Password"
                    ></input>
                    <br />
                    {errors.password && (
                      <p className="text-danger">This field is required</p>
                    )}
                  </div>
                  <div className="mb-2">
                    <label>Confirm Password</label>
                    <input
                      {...register("confirmpassword", { required: true })}
                      className="form-control"
                      type="password"
                      placeholder="Repeat your Password"
                    ></input>
                    <br />
                    {errors.confirmpassword && (
                      <p className="text-danger">This field is required</p>
                    )}
                  </div>
                  <button className="btn btn-success mt-2">update</button><br /><br />
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* <Modal show={show} onHide={handleClose} centered size='lg'>
        <Modal.Header className='bg-dark text-white' closeButton>
          <Modal.Title >Change Password</Modal.Title>
        </Modal.Header>
        <Modal.Body> */}
      {/* </Modal.Body>
      </Modal> */}
    </>
  )
};

export default PartnerChangePassword;