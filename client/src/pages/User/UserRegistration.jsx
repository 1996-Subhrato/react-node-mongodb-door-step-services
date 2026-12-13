import {useForm} from "react-hook-form";
import axios from "axios";
import {useState, useEffect} from "react";
import {useNavigate, Link} from "react-router-dom";
import {Server_URL} from "../../../utils/config";
import {showSuccessToast, showErrorToast} from "../../utils/Toasthelper";

function UserRegister() {
    const {
        register,
        handleSubmit,
        formState: {errors},
        reset,
        setFocus,
        setValue,
    } = useForm();

    const navigate = useNavigate();
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);
    const [pincode, setPincode] = useState("");

    useEffect(() => {
        async function fetchStates() {
            try {
                const {data} = await axios.get(`${Server_URL}partner-view-state`);
                if (data.error) showErrorToast(data.message);
                else setStates(data.result);
            } catch (error) {
                showErrorToast(error.message);
            }
        }

        fetchStates();
        setFocus("fullName");
    }, [setFocus]);

    async function handleStateChange(e) {
        const stateId = e.target.value;
        setCities([]); // Reset cities when state changes
        setPincode("");
        try {
            const {data} = await axios.get(`${Server_URL}partner-view-city/${stateId}`);
            if (data.error) showErrorToast(data.message);
            else setCities(data.result);
        } catch (error) {
            showErrorToast(error.message);
        }
    }

    function handleCityChange(e) {
        const cityId = e.target.value;
        const selectedCity = cities.find(city => city._id === cityId);
        if (selectedCity) {
            setPincode(selectedCity.pincode);
            setValue("pincode", selectedCity.pincode); // Set pincode in form
        }
    }

    async function onSubmit(data) {
        try {
            const {data: response} = await axios.post(`${Server_URL}manage-user`, data);
            if (response.error) showErrorToast(response.message);
            else {
                reset();
                showSuccessToast(response.message);
                navigate("/user-login");
            }
        } catch (error) {
            showErrorToast(error.message);
        }
    }

    return (
        <div className="container py-5">
            <div className="row">
                <div className="col-md-8 offset-md-2">
                    <div className="card shadow-lg">
                        <div className="card-header bg-dark text-white py-2">Create User Account</div>
                        <div className="card-body">
                            <form onSubmit={handleSubmit(onSubmit)}>
                                <div className="mb-3">
                                    <label>Full Name</label>
                                    <input
                                        {...register("fullName", {required: "Full Name is required"})}
                                        className="form-control"
                                        type="text"
                                        placeholder="Enter your Full Name"
                                    />
                                    {errors.fullName && <p className="text-danger">{errors.fullName.message}</p>}
                                </div>

                                <div className="mb-3">
                                    <label>Email</label>
                                    <input
                                        {...register("email", {required: "Email is required"})}
                                        className="form-control"
                                        type="email"
                                        placeholder="Enter your Email"
                                    />
                                    {errors.email && <p className="text-danger">{errors.email.message}</p>}
                                </div>

                                <div className="mb-3">
                                    <label>Password</label>
                                    <input
                                        {...register("password", {required: "Password is required"})}
                                        className="form-control"
                                        type="password"
                                        placeholder="Enter your Password"
                                    />
                                    {errors.password && <p className="text-danger">{errors.password.message}</p>}
                                </div>

                                <div className="mb-3">
                                    <label>Mobile Number</label>
                                    <input
                                        {...register("mobile", {required: "Mobile Number is required"})}
                                        className="form-control"
                                        type="tel"
                                        placeholder="Enter your Mobile Number"
                                    />
                                    {errors.mobile && <p className="text-danger">{errors.mobile.message}</p>}
                                </div>

                                {/* Horizontal Row for State, City, and Pincode */}
                                <div className="row">
                                    <div className="col-md-4 mb-3">
                                        <label>State</label>
                                        <select
                                            className="form-control"
                                            {...register("state", {required: "State is required"})}
                                            onChange={handleStateChange}
                                        >
                                            <option>Select State</option>
                                            {states.map(state => (
                                                <option key={state._id} value={state._id}>{state.statename}</option>
                                            ))}
                                        </select>
                                        {errors.state && <p className="text-danger">{errors.state.message}</p>}
                                    </div>

                                    <div className="col-md-4 mb-3">
                                        <label>City</label>
                                        <select
                                            className="form-control"
                                            {...register("city", {required: "City is required"})}
                                            onChange={handleCityChange}
                                        >
                                            <option value="">Select City</option>
                                            {cities.map(city => (
                                                <option key={city._id} value={city._id}>{city.cityname}</option>
                                            ))}
                                        </select>
                                        {errors.city && <p className="text-danger">{errors.city.message}</p>}
                                    </div>

                                    <div className="col-md-4 mb-3">
                                        <label>Pincode</label>
                                        <input
                                            {...register("pincode", {required: "Pincode is required"})}
                                            className="form-control"
                                            type="text"
                                            placeholder="Pincode"
                                            value={pincode}
                                            readOnly
                                        />
                                        {errors.pincode && <p className="text-danger">{errors.pincode.message}</p>}
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label>Address</label>
                                    <textarea {...register("address")} className="form-control shadow"
                                              rows='5'></textarea>
                                    {errors.address && <p className="text-danger">{errors.address.message}</p>}
                                </div>

                                <button className="btn btn-success mt-2">Register</button>
                            </form>

                            <div className="text-center">
                                <span>Already Registered? <Link to="/user-login">Login</Link></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default UserRegister;
