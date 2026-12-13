const crypto = require('crypto');
const db = require('../config/connection');
const { ObjectId } = require('mongodb');
const { generateToken } = require('../utils/jwt');
const { hashPassword, comparePassword } = require('../utils/password');
const { sendOtpEmail } = require('../utils/emailService');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { isValidObjectId, sanitizeInput, processUploadedPhoto } = require('../utils/validators');

const userController = {};

// User Registration
userController.UserRegistration = async (req, res) => {
    try {
        const collection = "User";
        const email = req.body.email ? req.body.email.toLowerCase().trim() : '';
        const { fullName, password, mobile, state, city, pincode, address } = req.body;

        if (!email || !password || !fullName) {
            return sendError(res, 'Full name, email, and password are required', 400);
        }

        if (password.length < 6) {
            return sendError(res, 'Password must be at least 6 characters long', 400);
        }

        const existing = await db.collection(collection).findOne({ email });
        if (existing) {
            return sendError(res, 'Email Already Exists', 400);
        }

        const hashedPassword = await hashPassword(password);
        const document = {
            fullName: fullName.trim(),
            email,
            password: hashedPassword,
            mobile: mobile || '',
            state: isValidObjectId(state) ? new ObjectId(state) : null,
            city: isValidObjectId(city) ? new ObjectId(city) : null,
            pincode: pincode || '',
            address: address || '',
            photo: '',
            createdAt: new Date()
        };

        await db.collection(collection).insertOne(document);
        return sendSuccess(res, 'User Register Successfully', null, 201);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// User Login
userController.UserLogin = async (req, res) => {
    try {
        const email = req.body.email ? req.body.email.toLowerCase().trim() : '';
        const { password } = req.body;

        if (!email || !password) {
            return sendError(res, 'Email and password are required', 400);
        }

        const collection = "User";
        const user = await db.collection(collection).findOne({ email });

        if (!user) {
            return sendError(res, 'Invalid Email or Password', 401);
        }

        const isMatch = await comparePassword(password, user.password);
        if (!isMatch) {
            return sendError(res, 'Invalid Email or Password', 401);
        }

        // Auto-upgrade plain text passwords to bcrypt
        if (!user.password.startsWith('$2a$') && !user.password.startsWith('$2b$')) {
            const rehash = await hashPassword(password);
            await db.collection(collection).updateOne({ _id: user._id }, { $set: { password: rehash } });
        }

        const payload = {
            id: user._id.toString(),
            email: user.email,
            fullName: user.fullName,
            role: 'user'
        };

        const token = generateToken(payload, '24h');
        return sendSuccess(res, 'User Login Successfully', null, 200, { token });
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// User Forgot Password - Generate & Send OTP securely
userController.UserForgotPassword = async (req, res) => {
    try {
        const email = req.body.email ? req.body.email.toLowerCase().trim() : '';
        if (!email) {
            return sendError(res, 'Email is required', 400);
        }

        const collection = "User";
        const user = await db.collection(collection).findOne({ email });

        if (!user) {
            return sendError(res, 'Invalid Email', 404);
        }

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

// User Verify OTP
userController.UserVerfiyOtp = async (req, res) => {
    try {
        const email = req.body.email ? req.body.email.toLowerCase().trim() : '';
        const otpInput = parseInt(req.body.otp, 10);

        if (!email || isNaN(otpInput)) {
            return sendError(res, 'Email and numeric OTP are required', 400);
        }

        const collection = 'User';
        const user = await db.collection(collection).findOne({ email });

        if (!user) {
            return sendError(res, 'Invalid Email', 404);
        }

        if (!user.otp || !user.otpExpiresAt || new Date() > new Date(user.otpExpiresAt)) {
            await db.collection(collection).updateOne({ email }, { $set: { otp: "", otpExpiresAt: "", otpVerified: false } });
            return sendError(res, 'OTP expired', 400);
        }

        if (user.otp === otpInput) {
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

// User Reset Password - Requires verified OTP
userController.UserResetPassword = async (req, res) => {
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

        const collection = 'User';
        const user = await db.collection(collection).findOne({ email });

        if (!user) {
            return sendError(res, 'User not found', 404);
        }

        if (!user.otpVerified || !user.otpVerifiedExpiresAt || new Date() > new Date(user.otpVerifiedExpiresAt)) {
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

// User Change Password
userController.UserChangePassword = async (req, res) => {
    try {
        const { currentpassword, password, confirmpassword } = req.body;

        if (!currentpassword || !password || !confirmpassword) {
            return sendError(res, 'Current password, new password, and confirmation are required', 400);
        }

        if (password !== confirmpassword) {
            return sendError(res, 'New Password & confirm password not same', 400);
        }

        if (password.length < 6) {
            return sendError(res, 'New password must be at least 6 characters long', 400);
        }

        const collection = "User";
        const filter = { _id: new ObjectId(req.userInfo.id) };
        const user = await db.collection(collection).findOne(filter);

        if (!user) {
            return sendError(res, 'User account not found', 404);
        }

        const isMatch = await comparePassword(currentpassword, user.password);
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

// View User Profile
userController.ViewUser = async (req, res) => {
    try {
        const collection = "User";
        if (!isValidObjectId(req.userInfo.id)) {
            return sendError(res, 'Invalid user ID', 400);
        }
        const filter = { _id: new ObjectId(req.userInfo.id) };

        const result = await db.collection(collection).aggregate([
            { $match: filter },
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
                    fullName: 1,
                    email: 1,
                    mobile: 1,
                    pincode: 1,
                    address: 1,
                    photo: 1,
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

// Delete User (User deleting their own account)
userController.DeleteUser = async (req, res) => {
    try {
        const { _id } = req.params;
        if (!isValidObjectId(_id)) {
            return sendError(res, 'Invalid user ID format', 400);
        }

        // Horizontal access protection: user can only delete self
        if (_id !== req.userInfo.id) {
            return sendError(res, 'Access denied: You cannot delete another user account', 403);
        }

        await db.collection("User").deleteOne({ _id: new ObjectId(_id) });
        return sendSuccess(res, "User deleted Successful");
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// User Update Photo
userController.UpdatePhoto = async (req, res) => {
    try {
        const uploadResult = await processUploadedPhoto(req.files, 'photo');
        if (!uploadResult.success) {
            return sendError(res, uploadResult.error, 400);
        }

        const filter = { _id: new ObjectId(req.userInfo.id) };
        await db.collection("User").updateOne(filter, { $set: { photo: uploadResult.dbPath } });

        return sendSuccess(res, 'photo uploaded successfully', { photo: uploadResult.dbPath });
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Edit Info User
userController.EditInfoUser = async (req, res) => {
    try {
        const collection = "User";
        const filter = { _id: new ObjectId(req.userInfo.id) };
        const document = {
            fullName: req.body.fullName,
            email: req.body.email ? req.body.email.toLowerCase().trim() : undefined,
            mobile: req.body.mobile,
            address: req.body.address,
            updatedAt: new Date()
        };

        Object.keys(document).forEach(key => document[key] === undefined && delete document[key]);

        const result = await db.collection(collection).updateOne(filter, { $set: document });
        return sendSuccess(res, 'Info updated successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Check Token Status
userController.UserExist = async (req, res) => {
    return sendSuccess(res, 'User Login successfullt');
};

userController.CheckToken = async (req, res) => {
    return sendSuccess(res, 'Token exists');
};

// View Category for User
userController.ViewCategoryUser = async (req, res) => {
    try {
        const collection = "Category";
        const result = await db.collection(collection).find().toArray();
        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// View Particular Category Protected
userController.ViewParticularCategoryProtected = async (req, res) => {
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

// View Particular SubCategory Protected
userController.ViewParticularSubCategoryProtected = async (req, res) => {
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

// User SubCategory Details
userController.UserSubCategoryDetails = async (req, res) => {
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
                    briefDescription: 1,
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

// User Particular Partner (List active partners for subcategory)
userController.UserParticularPartner = async (req, res) => {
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

// User Partner Details
userController.UserPartnerDetails = async (req, res) => {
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
                    description: 1,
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

// Add Booking Details - With Concurrency Conflict Check & Validation
userController.AddBookingDetails = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendError(res, 'Invalid partner ID format', 400);
        }

        const { date, email, mobile, state, city, pincode, address, slots, totalPrice, category, subcategory } = req.body;

        if (!slots || !Array.isArray(slots) || slots.length === 0) {
            return sendError(res, "No slots selected. Please select at least one slot.", 400);
        }

        if (!isValidObjectId(category) || !isValidObjectId(subcategory)) {
            return sendError(res, "Invalid category or subcategory ID", 400);
        }

        const partnerId = new ObjectId(id);
        const userId = new ObjectId(req.userInfo.id);

        // Verify partner exists and is active
        const partner = await db.collection("Partner").findOne({ _id: partnerId, status: 'Active' });
        if (!partner) {
            return sendError(res, "Selected service provider is not available", 400);
        }

        // Format booking date as YYYY-MM-DD
        const formattedDate = new Date(date).toISOString().slice(0, 10);

        // Concurrency / Conflict Check: Ensure none of the requested slots are already booked on this date
        const existingBookings = await db.collection("Booking").find({
            partnerId,
            date: formattedDate,
            status: { $in: ['Confirmed', 'Active'] }
        }).toArray();

        if (existingBookings.length > 0) {
            const existingBookingIds = existingBookings.map(b => b._id);
            const bookedDetails = await db.collection("Booking-Details").find({
                booking_id: { $in: existingBookingIds }
            }).toArray();

            for (const newSlot of slots) {
                const isConflict = bookedDetails.some(bd =>
                    (newSlot.start < bd.end_time && newSlot.end > bd.start_time) ||
                    (newSlot.start >= bd.start_time && newSlot.end <= bd.end_time)
                );
                if (isConflict) {
                    return sendError(res, `Slot ${newSlot.start} - ${newSlot.end} has already been booked. Please choose another slot.`, 409);
                }
            }
        }

        const bookingData = {
            date: formattedDate,
            email: email || req.userInfo.email,
            mobile: mobile || '',
            state: state || '',
            city: city || '',
            pincode: pincode || '',
            address: address || '',
            total: totalPrice,
            userId,
            partnerId,
            category: new ObjectId(category),
            subcategory: new ObjectId(subcategory),
            status: 'Confirmed',
            createdAt: new Date()
        };

        const result = await db.collection("Booking").insertOne(bookingData);

        const slotData = slots.map(slot => ({
            start_time: slot.start,
            end_time: slot.end,
            booking_id: result.insertedId,
            createdAt: new Date()
        }));

        await db.collection("Booking-Details").insertMany(slotData);

        return sendSuccess(res, "Booking saved successfully.", { bookingId: result.insertedId }, 201);
    } catch (error) {
        return sendError(res, error.message || "Failed to save booking.", 500);
    }
};

// User Booking Data
userController.UserBookingData = async (req, res) => {
    try {
        const collection = "Booking";
        const filter = { userId: new ObjectId(req.userInfo.id) };

        const result = await db.collection(collection).aggregate([
            { $match: filter },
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
                    subcategoryPhoto: "$subcategoryInfo.photo",
                }
            }
        ]).toArray();

        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

module.exports = userController;
