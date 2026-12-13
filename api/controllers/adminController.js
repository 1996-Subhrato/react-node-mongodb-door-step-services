const crypto = require('crypto');
const db = require('../config/connection');
const { ObjectId } = require('mongodb');
const { generateToken, verifyToken } = require('../utils/jwt');
const { hashPassword, comparePassword } = require('../utils/password');
const { sendOtpEmail } = require('../utils/emailService');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { isValidObjectId, sanitizeInput, processUploadedPhoto } = require('../utils/validators');

const adminController = {};

// Admin Registration (Protected: only existing admin can add new admin, OR initial bootstrap if no admin exists)
adminController.AdminRegistration = async (req, res) => {
    try {
        const collection = "Admin";
        const email = req.body.email ? req.body.email.toLowerCase().trim() : '';
        const { password, fullName, mobile, address } = req.body;

        if (!email || !password || !fullName) {
            return sendError(res, 'Full name, email, and password are required', 400);
        }

        const adminCount = await db.collection(collection).countDocuments();
        if (adminCount > 0) {
            let isAdmin = false;
            const authHeader = req.headers.authorization;
            if (authHeader && authHeader.startsWith('Bearer ')) {
                try {
                    const token = authHeader.split(' ')[1];
                    const decoded = verifyToken(token);
                    if (decoded && decoded.role === 'admin') {
                        isAdmin = true;
                    }
                } catch (err) {}
            }
            if (!isAdmin) {
                return sendError(res, 'Administrator privileges required to register another admin', 403);
            }
        }

        const existingAdmin = await db.collection(collection).findOne({ email });
        if (existingAdmin) {
            return sendError(res, 'Email already exists', 400);
        }

        const hashedPassword = await hashPassword(password);
        const adminDoc = {
            fullName: fullName.trim(),
            email,
            password: hashedPassword,
            mobile: mobile || '',
            address: address || '',
            photo: '',
            createdAt: new Date()
        };

        await db.collection(collection).insertOne(adminDoc);
        return sendSuccess(res, 'Admin registered successfully', null, 201);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Admin Login
adminController.AdminLogin = async (req, res) => {
    try {
        const email = req.body.email ? req.body.email.toLowerCase().trim() : '';
        const { password } = req.body;

        if (!email || !password) {
            return sendError(res, 'Email and password are required', 400);
        }

        const collection = "Admin";
        const admin = await db.collection(collection).findOne({ email });

        if (!admin) {
            return sendError(res, 'Invalid Email or Password', 401);
        }

        const isMatch = await comparePassword(password, admin.password);
        if (!isMatch) {
            return sendError(res, 'Invalid Email or Password', 401);
        }

        // Auto-upgrade plain-text password to bcrypt hash if needed
        if (!admin.password.startsWith('$2a$') && !admin.password.startsWith('$2b$')) {
            const rehash = await hashPassword(password);
            await db.collection(collection).updateOne({ _id: admin._id }, { $set: { password: rehash } });
        }

        const payload = {
            id: admin._id.toString(),
            email: admin.email,
            fullName: admin.fullName,
            role: 'admin'
        };

        const token = generateToken(payload, '24h');
        return sendSuccess(res, 'Admin Login Successfully', null, 200, { token });
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View Admin Profile
adminController.ViewAdmin = async (req, res) => {
    try {
        const collection = "Admin";
        if (!isValidObjectId(req.adminInfo.id)) {
            return sendError(res, 'Invalid admin ID', 400);
        }
        const filter = { _id: new ObjectId(req.adminInfo.id) };
        const admin = await db.collection(collection).findOne(filter, { projection: { password: 0, otp: 0, otpExpiresAt: 0 } });
        
        return sendSuccess(res, 'Data fetched successfully', admin ? [admin] : []);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Edit Admin Info
adminController.EditInfoAdmin = async (req, res) => {
    try {
        const collection = "Admin";
        if (!isValidObjectId(req.adminInfo.id)) {
            return sendError(res, 'Invalid admin ID', 400);
        }
        const filter = { _id: new ObjectId(req.adminInfo.id) };
        const document = {
            fullName: req.body.fullName,
            email: req.body.email ? req.body.email.toLowerCase().trim() : undefined,
            mobile: req.body.mobile,
            address: req.body.address,
            updatedAt: new Date()
        };

        // Remove undefined keys
        Object.keys(document).forEach(key => document[key] === undefined && delete document[key]);

        const result = await db.collection(collection).updateOne(filter, { $set: document });
        return sendSuccess(res, 'Info updated successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Delete Admin
adminController.DeleteAdmin = async (req, res) => {
    try {
        const { _id } = req.params;
        if (!isValidObjectId(_id)) {
            return sendError(res, 'Invalid admin ID format', 400);
        }

        const collection = "Admin";
        const count = await db.collection(collection).countDocuments();
        if (count <= 1) {
            return sendError(res, 'Cannot delete the only remaining admin account', 400);
        }

        await db.collection(collection).deleteOne({ _id: new ObjectId(_id) });
        return sendSuccess(res, 'Admin deleted successfully');
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Add Category
adminController.AddCategory = async (req, res) => {
    try {
        const collection = "Category";
        const categoryname = req.body.categoryname ? req.body.categoryname.trim() : '';

        if (!categoryname) {
            return sendError(res, 'Category name is required', 400);
        }

        const existing = await db.collection(collection).findOne({
            categoryname: { $regex: new RegExp(`^${categoryname}$`, 'i') }
        });

        if (existing) {
            return sendError(res, 'Category Already exists', 400);
        }

        const newCategory = {
            categoryname,
            description: req.body.description || '',
            photo: req.body.photo || '',
            createdAt: new Date()
        };

        const result = await db.collection(collection).insertOne(newCategory);
        return sendSuccess(res, 'Category Added Successfully', result, 201);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View Category (Admin)
adminController.ViewCategory = async (req, res) => {
    try {
        const collection = "Category";
        const result = await db.collection(collection).find().toArray();
        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View Category (Partner / Public)
adminController.ViewCategoryPartner = async (req, res) => {
    try {
        const collection = "Category";
        const result = await db.collection(collection).find().toArray();
        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Delete Category
adminController.DeleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendError(res, 'Invalid category ID format', 400);
        }
        const filter = new ObjectId(id);

        const subcategoryResult = await db.collection("Subcategory").findOne({ categoryId: filter });
        if (subcategoryResult) {
            return sendError(res, 'Cannot delete this category. It is linked to subcategories.', 400);
        }

        const partnerResult = await db.collection("Partner").findOne({ category: filter });
        if (partnerResult) {
            return sendError(res, 'Cannot delete this category. It is linked to providers.', 400);
        }

        await db.collection("Category").deleteOne({ _id: filter });
        return sendSuccess(res, 'Category deleted successfully.');
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Add SubCategory
adminController.AddSubCategory = async (req, res) => {
    try {
        const collection = "Subcategory";
        const subcategory = req.body.subcategory ? req.body.subcategory.trim() : '';
        const categoryId = req.body.category;

        if (!subcategory || !categoryId) {
            return sendError(res, 'Subcategory name and parent category are required', 400);
        }

        if (!isValidObjectId(categoryId)) {
            return sendError(res, 'Invalid category ID format', 400);
        }

        const existing = await db.collection(collection).findOne({
            subcategory: { $regex: new RegExp(`^${subcategory}$`, 'i') },
            categoryId: new ObjectId(categoryId)
        });

        if (existing) {
            return sendError(res, 'Sub-category already exists for this category', 400);
        }

        const document = {
            subcategory,
            categoryId: new ObjectId(categoryId),
            description: req.body.briefDescription || req.body.description || '',
            photo: "",
            createdAt: new Date()
        };

        const result = await db.collection(collection).insertOne(document);
        return sendSuccess(res, 'Sub-Category Added Successfully', result, 201);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View SubCategory
adminController.ViewSubCategory = async (req, res) => {
    try {
        const collection = "Subcategory";
        const result = await db.collection(collection).aggregate([
            {
                $lookup: {
                    from: "Category",
                    localField: "categoryId",
                    foreignField: "_id",
                    as: "categoryInfo"
                }
            },
            { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 1,
                    subcategory: 1,
                    photo: 1,
                    description: 1,
                    categoryInfo: { $ifNull: ["$categoryInfo.categoryname", "Unassigned"] }
                }
            }
        ]).toArray();

        return sendSuccess(res, "Document Fetched Successfully", result);
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

// Delete SubCategory
adminController.DeleteSubCategory = async (req, res) => {
    try {
        const { _id } = req.params;
        if (!isValidObjectId(_id)) {
            return sendError(res, 'Invalid subcategory ID format', 400);
        }
        const filter = new ObjectId(_id);

        const partnerResult = await db.collection("Partner").findOne({ subcategory: filter });
        if (partnerResult) {
            return sendError(res, 'Cannot delete this subcategory. It is linked to providers.', 400);
        }

        await db.collection("Subcategory").deleteOne({ _id: filter });
        return sendSuccess(res, 'Sub-Category deleted Successfully');
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Read SubCategory by categoryId
adminController.ReadSubCat = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendError(res, 'Invalid category ID format', 400);
        }
        const documents = await db.collection("Subcategory").find({ categoryId: new ObjectId(id) }).toArray();
        return sendSuccess(res, "Document Fetched Successfully", documents);
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

// Show All Partners (Admin)
adminController.ShowAllPartner = async (req, res) => {
    try {
        const collection = "Partner";
        const result = await db.collection(collection).aggregate([
            {
                $lookup: {
                    from: "Category",
                    localField: "category",
                    foreignField: "_id",
                    as: "categoryInfo"
                }
            },
            { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "Subcategory",
                    localField: "subcategory",
                    foreignField: "_id",
                    as: "subcategoryInfo"
                }
            },
            { $unwind: { path: "$subcategoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "State",
                    localField: "state",
                    foreignField: "_id",
                    as: "stateInfo"
                }
            },
            { $unwind: { path: "$stateInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "City",
                    localField: "city",
                    foreignField: "_id",
                    as: "cityInfo"
                }
            },
            { $unwind: { path: "$cityInfo", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 1,
                    fullname: 1,
                    email: 1,
                    mobile: 1,
                    city: 1,
                    status: 1,
                    price: 1,
                    address: 1,
                    starttime: 1,
                    endtime: 1,
                    photo: 1,
                    categoryInfo: "$categoryInfo.categoryname",
                    subcategoryInfo: "$subcategoryInfo.subcategory",
                    stateInfo: "$stateInfo.statename",
                    cityInfo: "$cityInfo.cityname"
                }
            }
        ]).toArray();

        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Show All Partners (Public)
adminController.ShowAllPartnerPublic = async (req, res) => {
    try {
        const collection = "Partner";
        const result = await db.collection(collection).aggregate([
            { $match: { status: 'Active' } },
            {
                $lookup: {
                    from: "Category",
                    localField: "category",
                    foreignField: "_id",
                    as: "categoryInfo"
                }
            },
            { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "Subcategory",
                    localField: "subcategory",
                    foreignField: "_id",
                    as: "subcategoryInfo"
                }
            },
            { $unwind: { path: "$subcategoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "State",
                    localField: "state",
                    foreignField: "_id",
                    as: "stateInfo"
                }
            },
            { $unwind: { path: "$stateInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "City",
                    localField: "city",
                    foreignField: "_id",
                    as: "cityInfo"
                }
            },
            { $unwind: { path: "$cityInfo", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 1,
                    fullname: 1,
                    email: 1,
                    mobile: 1,
                    city: 1,
                    status: 1,
                    price: 1,
                    address: 1,
                    starttime: 1,
                    endtime: 1,
                    photo: 1,
                    categoryInfo: "$categoryInfo.categoryname",
                    subcategoryInfo: "$subcategoryInfo.subcategory",
                    stateInfo: "$stateInfo.statename",
                    cityInfo: "$cityInfo.cityname"
                }
            }
        ]).toArray();

        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Admin Delete Partner
adminController.AdminDeletePartner = async (req, res) => {
    try {
        const { _id } = req.params;
        if (!isValidObjectId(_id)) {
            return sendError(res, 'Invalid partner ID format', 400);
        }
        await db.collection("Partner").deleteOne({ _id: new ObjectId(_id) });
        return sendSuccess(res, 'Partner deleted by admin');
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Admin Status Update (Partner)
adminController.AdminStatusUpdate = async (req, res) => {
    try {
        const { _id } = req.params;
        if (!isValidObjectId(_id)) {
            return sendError(res, 'Invalid partner ID format', 400);
        }
        const { status } = req.body;
        if (!status || !['Active', 'In-active'].includes(status)) {
            return sendError(res, 'Status must be Active or In-active', 400);
        }

        await db.collection("Partner").updateOne(
            { _id: new ObjectId(_id) },
            { $set: { status, updatedAt: new Date() } }
        );
        return sendSuccess(res, `Status updated to ${status}`);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Show All Users
adminController.ShowAllUser = async (req, res) => {
    try {
        const collection = "User";
        const result = await db.collection(collection).find({}, { projection: { password: 0, otp: 0 } }).toArray();
        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Admin Delete User
adminController.AdminDeleteUser = async (req, res) => {
    try {
        const { _id } = req.params;
        if (!isValidObjectId(_id)) {
            return sendError(res, 'Invalid user ID format', 400);
        }
        await db.collection("User").deleteOne({ _id: new ObjectId(_id) });
        return sendSuccess(res, 'User deleted by admin');
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Admin Forgot Password - Generate & Send OTP securely
adminController.AdminForgotPassword = async (req, res) => {
    try {
        const email = req.body.email ? req.body.email.toLowerCase().trim() : '';
        if (!email) {
            return sendError(res, 'Email is required', 400);
        }

        const collection = "Admin";
        const admin = await db.collection(collection).findOne({ email });

        if (!admin) {
            return sendError(res, 'Invalid Email', 404);
        }

        // Generate cryptographically secure 6-digit OTP
        const otp = crypto.randomInt(100000, 999999);
        const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        await db.collection(collection).updateOne(
            { email },
            { $set: { otp, otpExpiresAt, otpVerified: false } }
        );

        const emailResult = await sendOtpEmail(email, otp);
        return sendSuccess(res, emailResult.message || 'OTP sent successfully', { email });
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Admin Verify OTP
adminController.AdminVerfiyOtp = async (req, res) => {
    try {
        const email = req.body.email ? req.body.email.toLowerCase().trim() : '';
        const otpInput = parseInt(req.body.otp, 10);

        if (!email || isNaN(otpInput)) {
            return sendError(res, 'Email and valid numeric OTP are required', 400);
        }

        const collection = 'Admin';
        const admin = await db.collection(collection).findOne({ email });

        if (!admin) {
            return sendError(res, 'Invalid Email', 404);
        }

        if (!admin.otp || !admin.otpExpiresAt || new Date() > new Date(admin.otpExpiresAt)) {
            await db.collection(collection).updateOne({ email }, { $set: { otp: "", otpExpiresAt: "", otpVerified: false } });
            return sendError(res, 'OTP expired', 400);
        }

        if (admin.otp === otpInput) {
            // Mark OTP as verified with a 15-minute validity window
            await db.collection(collection).updateOne(
                { email },
                { $set: { otpVerified: true, otpVerifiedExpiresAt: new Date(Date.now() + 15 * 60 * 1000) } }
            );
            return sendSuccess(res, 'OTP verify successfully');
        } else {
            return sendError(res, 'Invalid OTP', 400);
        }
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

// Admin Reset Password - Requires verified OTP
adminController.AdminResetPassword = async (req, res) => {
    try {
        const email = req.body.email ? req.body.email.toLowerCase().trim() : '';
        const { newpassword, confirmpassword } = req.body;

        if (!email || !newpassword || !confirmpassword) {
            return sendError(res, 'Email, new password, and confirmation are required', 400);
        }

        if (newpassword !== confirmpassword) {
            return sendError(res, 'Confirm Password not matched', 400);
        }

        if (newpassword.length < 6) {
            return sendError(res, 'Password must be at least 6 characters long', 400);
        }

        const collection = 'Admin';
        const admin = await db.collection(collection).findOne({ email });

        if (!admin) {
            return sendError(res, 'Admin account not found', 404);
        }

        // Verify that OTP verification took place and is still valid
        if (!admin.otpVerified || !admin.otpVerifiedExpiresAt || new Date() > new Date(admin.otpVerifiedExpiresAt)) {
            return sendError(res, 'Unauthorized password reset attempt. Please verify OTP first.', 403);
        }

        const hashedPassword = await hashPassword(newpassword);

        await db.collection(collection).updateOne(
            { email },
            {
                $set: { password: hashedPassword, updatedAt: new Date() },
                $unset: { otp: "", otpExpiresAt: "", otpVerified: "", otpVerifiedExpiresAt: "" }
            }
        );

        return sendSuccess(res, 'Password Updated successfully');
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

// Add State
adminController.AdminState = async (req, res) => {
    try {
        const collection = "State";
        const statename = req.body.statename ? req.body.statename.trim() : '';

        if (!statename) {
            return sendError(res, 'State name is required', 400);
        }

        const existing = await db.collection(collection).findOne({
            statename: { $regex: new RegExp(`^${statename}$`, 'i') }
        });

        if (existing) {
            return sendError(res, 'State Already Exists', 400);
        }

        const result = await db.collection(collection).insertOne({ statename, createdAt: new Date() });
        return sendSuccess(res, 'state added Successfully', result, 201);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View State
adminController.ViewState = async (req, res) => {
    try {
        const collection = "State";
        const result = await db.collection(collection).find().toArray();
        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Delete State
adminController.DeleteState = async (req, res) => {
    try {
        const { _id } = req.params;
        if (!isValidObjectId(_id)) {
            return sendError(res, 'Invalid state ID format', 400);
        }
        const filter = new ObjectId(_id);

        const cityResult = await db.collection("City").findOne({ stateId: filter });
        if (cityResult) {
            return sendError(res, 'Cannot delete this state. It is linked to cities...', 400);
        }

        const partnerResult = await db.collection("Partner").findOne({ state: filter });
        if (partnerResult) {
            return sendError(res, 'Cannot delete this state. It is linked to partners...', 400);
        }

        await db.collection("State").deleteOne({ _id: filter });
        return sendSuccess(res, 'State deleted');
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Add City
adminController.AdminAddCity = async (req, res) => {
    try {
        const collection = "City";
        const cityname = req.body.cityname ? req.body.cityname.trim() : '';
        const { stateId, pincode } = req.body;

        if (!cityname || !stateId) {
            return sendError(res, 'City name and state are required', 400);
        }

        if (!isValidObjectId(stateId)) {
            return sendError(res, 'Invalid state ID format', 400);
        }

        const existing = await db.collection(collection).findOne({
            cityname: { $regex: new RegExp(`^${cityname}$`, 'i') },
            stateId: new ObjectId(stateId)
        });

        if (existing) {
            return sendError(res, 'City Already Exists for this state', 400);
        }

        const document = {
            cityname,
            stateId: new ObjectId(stateId),
            pincode: pincode || '',
            createdAt: new Date()
        };

        const result = await db.collection(collection).insertOne(document);
        return sendSuccess(res, 'city added Successfully', result, 201);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View City
adminController.Viewcity = async (req, res) => {
    try {
        const collection = "City";
        const result = await db.collection(collection).aggregate([
            {
                $lookup: {
                    from: "State",
                    localField: "stateId",
                    foreignField: "_id",
                    as: "stateInfo"
                }
            },
            { $unwind: { path: "$stateInfo", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 1,
                    cityname: 1,
                    pincode: 1,
                    stateInfo: "$stateInfo.statename"
                }
            }
        ]).toArray();

        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Delete City
adminController.DeleteCity = async (req, res) => {
    try {
        const { _id } = req.params;
        if (!isValidObjectId(_id)) {
            return sendError(res, 'Invalid city ID format', 400);
        }
        const filter = new ObjectId(_id);

        const partnerResult = await db.collection("Partner").findOne({ city: filter });
        if (partnerResult) {
            return sendError(res, 'Cannot delete this city. It is linked to partners...', 400);
        }

        await db.collection("City").deleteOne({ _id: filter });
        return sendSuccess(res, 'City deleted');
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Admin Change Password
adminController.AdminChangePassword = async (req, res) => {
    try {
        const { currentpassword, password, confirmpassword } = req.body;
        if (!currentpassword || !password || !confirmpassword) {
            return sendError(res, 'Current password, new password, and confirmation are required', 400);
        }

        if (password !== confirmpassword) {
            return sendError(res, 'New Password & confirm password not same', 400);
        }

        if (password.length < 6) {
            return sendError(res, 'New password must be at least 6 characters', 400);
        }

        const collection = "Admin";
        const filter = { _id: new ObjectId(req.adminInfo.id) };
        const admin = await db.collection(collection).findOne(filter);

        if (!admin) {
            return sendError(res, 'Admin account not found', 404);
        }

        const isMatch = await comparePassword(currentpassword, admin.password);
        if (!isMatch) {
            return sendError(res, 'Incorrect current password', 400);
        }

        const hashedPassword = await hashPassword(password);
        await db.collection(collection).updateOne(filter, { $set: { password: hashedPassword, updatedAt: new Date() } });

        return sendSuccess(res, 'Password updated successfully');
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Admin Update Photo
adminController.UpdatePhoto = async (req, res) => {
    try {
        const uploadResult = await processUploadedPhoto(req.files, 'photo');
        if (!uploadResult.success) {
            return sendError(res, uploadResult.error, 400);
        }

        const filter = { _id: new ObjectId(req.adminInfo.id) };
        await db.collection("Admin").updateOne(filter, { $set: { photo: uploadResult.dbPath } });

        return sendSuccess(res, 'photo uploaded successfully', { photo: uploadResult.dbPath });
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View Single Category
adminController.ViewSingleCategory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendError(res, 'Invalid category ID format', 400);
        }
        const result = await db.collection("Category").find({ _id: new ObjectId(id) }).toArray();
        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Category Update Photo
adminController.CategoryUpdatePhoto = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendError(res, 'Invalid category ID format', 400);
        }

        const uploadResult = await processUploadedPhoto(req.files, 'photo');
        if (!uploadResult.success) {
            return sendError(res, uploadResult.error, 400);
        }

        await db.collection("Category").updateOne(
            { _id: new ObjectId(id) },
            { $set: { photo: uploadResult.dbPath } }
        );

        return sendSuccess(res, 'photo uploaded successfully', { photo: uploadResult.dbPath });
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View Single Subcategory
adminController.ViewSingleSubcategory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendError(res, 'Invalid subcategory ID format', 400);
        }

        const result = await db.collection("Subcategory").aggregate([
            { $match: { _id: new ObjectId(id) } },
            {
                $lookup: {
                    from: "Category",
                    localField: "categoryId",
                    foreignField: "_id",
                    as: "categoryInfo"
                }
            },
            { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 1,
                    subcategory: 1,
                    photo: 1,
                    description: 1,
                    categoryInfo: "$categoryInfo.categoryname"
                }
            }
        ]).toArray();

        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Subcategory Update Photo
adminController.SubcategoryUpdatePhoto = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendError(res, 'Invalid subcategory ID format', 400);
        }

        const uploadResult = await processUploadedPhoto(req.files, 'photo');
        if (!uploadResult.success) {
            return sendError(res, uploadResult.error, 400);
        }

        await db.collection("Subcategory").updateOne(
            { _id: new ObjectId(id) },
            { $set: { photo: uploadResult.dbPath } }
        );

        return sendSuccess(res, 'photo uploaded successfully', { photo: uploadResult.dbPath });
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View Particular Subcategory by Category ID
adminController.ViewParticularSubcategory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendError(res, 'Invalid category ID format', 400);
        }

        const result = await db.collection("Subcategory").aggregate([
            { $match: { categoryId: new ObjectId(id) } },
            {
                $lookup: {
                    from: "Category",
                    localField: "categoryId",
                    foreignField: "_id",
                    as: "categoryInfo"
                }
            },
            { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 1,
                    subcategory: 1,
                    photo: 1,
                    categoryInfo: "$categoryInfo.categoryname"
                }
            }
        ]).toArray();

        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View Particular Partner
adminController.ViewParticularPartner = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendError(res, 'Invalid subcategory ID format', 400);
        }

        const result = await db.collection("Partner").aggregate([
            { $match: { subcategory: new ObjectId(id), status: 'Active' } },
            {
                $lookup: {
                    from: "Category",
                    localField: "category",
                    foreignField: "_id",
                    as: "categoryInfo"
                }
            },
            { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "Subcategory",
                    localField: "subcategory",
                    foreignField: "_id",
                    as: "subcategoryInfo"
                }
            },
            { $unwind: { path: "$subcategoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "State",
                    localField: "state",
                    foreignField: "_id",
                    as: "stateInfo"
                }
            },
            { $unwind: { path: "$stateInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "City",
                    localField: "city",
                    foreignField: "_id",
                    as: "cityInfo"
                }
            },
            { $unwind: { path: "$cityInfo", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 1,
                    fullname: 1,
                    email: 1,
                    mobile: 1,
                    status: 1,
                    price: 1,
                    address: 1,
                    starttime: 1,
                    endtime: 1,
                    photo: 1,
                    category: 1,
                    subcategory: 1,
                    categoryInfo: "$categoryInfo.categoryname",
                    subcategoryInfo: "$subcategoryInfo.subcategory",
                    stateInfo: "$stateInfo.statename",
                    cityInfo: "$cityInfo.cityname"
                }
            }
        ]).toArray();

        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View Partner Detail
adminController.ViewPartnerDetail = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendError(res, 'Invalid partner ID format', 400);
        }

        const result = await db.collection("Partner").aggregate([
            { $match: { _id: new ObjectId(id) } },
            {
                $lookup: {
                    from: "Category",
                    localField: "category",
                    foreignField: "_id",
                    as: "categoryInfo"
                }
            },
            { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "Subcategory",
                    localField: "subcategory",
                    foreignField: "_id",
                    as: "subcategoryInfo"
                }
            },
            { $unwind: { path: "$subcategoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "State",
                    localField: "state",
                    foreignField: "_id",
                    as: "stateInfo"
                }
            },
            { $unwind: { path: "$stateInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "City",
                    localField: "city",
                    foreignField: "_id",
                    as: "cityInfo"
                }
            },
            { $unwind: { path: "$cityInfo", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 1,
                    fullname: 1,
                    email: 1,
                    mobile: 1,
                    status: 1,
                    price: 1,
                    address: 1,
                    starttime: 1,
                    endtime: 1,
                    photo: 1,
                    category: "$categoryInfo._id",
                    categoryName: "$categoryInfo.categoryname",
                    subcategory: "$subcategoryInfo._id",
                    subcategoryName: "$subcategoryInfo.subcategory",
                    description: "$subcategoryInfo.description",
                    state: "$stateInfo.statename",
                    city: "$cityInfo.cityname"
                }
            }
        ]).toArray();

        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View Single Subcategory Data
adminController.ViewSingleSubcategoryData = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendError(res, 'Invalid subcategory ID format', 400);
        }

        const result = await db.collection("Subcategory").aggregate([
            { $match: { _id: new ObjectId(id) } },
            {
                $lookup: {
                    from: "Category",
                    localField: "categoryId",
                    foreignField: "_id",
                    as: "categoryInfo"
                }
            },
            { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 1,
                    subcategory: 1,
                    photo: 1,
                    description: 1,
                    categoryInfo: "$categoryInfo.categoryname"
                }
            }
        ]).toArray();

        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View Particular Category Data
adminController.ViewParticularCategoryData = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendError(res, 'Invalid category ID format', 400);
        }

        const result = await db.collection("Category").find({ _id: new ObjectId(id) }).toArray();
        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Admin Booking Data
adminController.AdminBookingData = async (req, res) => {
    try {
        const collection = "Booking";
        const result = await db.collection(collection).aggregate([
            {
                $lookup: {
                    from: "Category",
                    localField: "category",
                    foreignField: "_id",
                    as: "categoryInfo"
                }
            },
            { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "Subcategory",
                    localField: "subcategory",
                    foreignField: "_id",
                    as: "subcategoryInfo"
                }
            },
            { $unwind: { path: "$subcategoryInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "User",
                    localField: "userId",
                    foreignField: "_id",
                    as: "userInfo"
                }
            },
            { $unwind: { path: "$userInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "Partner",
                    localField: "partnerId",
                    foreignField: "_id",
                    as: "partnerInfo"
                }
            },
            { $unwind: { path: "$partnerInfo", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "Booking-Details",
                    let: { bookingId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: { $eq: ["$booking_id", "$$bookingId"] }
                            }
                        }
                    ],
                    as: "bookingdetailsInfo"
                }
            },
            {
                $project: {
                    total: 1,
                    date: 1,
                    mobile: 1,
                    email: 1,
                    state: 1,
                    city: 1,
                    pincode: 1,
                    address: 1,
                    status: 1,
                    bookingdetailsInfo: 1,
                    partnerName: "$partnerInfo.fullname",
                    partnerMobile: "$partnerInfo.mobile",
                    partnerEmail: "$partnerInfo.email",
                    userName: "$userInfo.fullName",
                    userEmail: "$userInfo.email",
                    userMobile: "$userInfo.mobile",
                    categoryInfo: "$categoryInfo.categoryname",
                    subcategoryInfo: "$subcategoryInfo.subcategory",
                }
            }
        ]).toArray();

        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

module.exports = adminController;
