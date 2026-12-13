import {useForm} from "react-hook-form";
import axios from "axios";
import {useState, useEffect, useContext} from "react";
// import { FaTrash } from "react-icons/fa";
// import { CiEdit } from "react-icons/ci";
// import Modal from "react-bootstrap/Modal";
// import EditForm from "./users/EditForm";
// import { userContext } from "../App";
// import { useNavigate } from "react-router-dom";
import {Server_URL} from "../../../utils/config";


function AdminDashboard() {
    return (
        <div className="py-5">
            <h1 className="py-5 mb-0 text-center">Welcome Admin</h1>
        </div>
    );
}

export default AdminDashboard;