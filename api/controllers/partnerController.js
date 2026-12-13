const crypto = require('crypto');
const db = require('../config/connection');
const { ObjectId } = require('mongodb');
const { generateToken } = require('../utils/jwt');
const { hashPassword, comparePassword } = require('../utils/password');
const { sendOtpEmail } = require('../utils/emailService');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { isValidObjectId, sanitizeInput, processUploadedPhoto } = require('../utils/validators');

const partnerController = {};

function generateHourlySlots(starttime, endtime) {
    const slots = [];
    if (!starttime || !endtime) return slots;

    let start = new Date(`1970-01-01T${starttime}Z`);
    const end = new Date(`1970-01-01T${endtime}Z`);

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start >= end) {
        return slots;
    }

    while (start < end) {
        const nextHour = new Date(start);
        nextHour.setHours(start.getHours() + 1);

        if (nextHour > end) break;

        slots.push({
            start: start.toISOString().substr(11, 8),
            end: nextHour.toISOString().substr(11, 8),
            available: true
        });

        start = nextHour;
    }

    return slots;
}

function markSlotAvailability(slots, bookedSlots) {
    return slots.map(slot => {
        const isUnavailable = bookedSlots.some(bookedSlot =>
            (slot.start < bookedSlot.end_time && slot.end > bookedSlot.start_time) ||
            (slot.start >= bookedSlot.start_time && slot.end <= bookedSlot.end_time)
        );

        return {
            start: slot.start,
            end: slot.end,
            available: !isUnavailable
        };
    });
}

// Partner Registration
partnerController.PartnerRegistration = async (req, res) => {
    try {
        const collection = "Partner";
        const email = req.body.email ? req.body.email.toLowerCase().trim() : '';
        const { fullName, password, mobile, state, city, category, subcategory, price, address, starttime, endtime } = req.body;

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
            fullname: fullName.trim(),
            email,
            password: hashedPassword,
            mobile: mobile || '',
            state: isValidObjectId(state) ? new ObjectId(state) : null,
            city: isValidObjectId(city) ? new ObjectId(city) : null,
            category: isValidObjectId(category) ? new ObjectId(category) : null,
            subcategory: isValidObjectId(subcategory) ? new ObjectId(subcategory) : null,
            status: 'Active',
            price: price || 0,
            address: address || '',
            starttime: starttime || '09:00:00',
            endtime: endtime || '18:00:00',
            photo: "",
            createdAt: new Date()
        };

        await db.collection(collection).insertOne(document);
        return sendSuccess(res, 'Partner Register Successfully', null, 201);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Partner Login
partnerController.PartnerLogin = async (req, res) => {
    try {
        const email = req.body.email ? req.body.email.toLowerCase().trim() : '';
        const { password } = req.body;

        if (!email || !password) {
            return sendError(res, 'Email and password are required', 400);
        }

        const collection = "Partner";
        const partner = await db.collection(collection).findOne({ email });

        if (!partner) {
            return sendError(res, 'Invalid Email or Password', 401);
        }

        if (partner.status === 'In-active') {
            return sendError(res, 'Your account was In-activate', 403);
        }

        const isMatch = await comparePassword(password, partner.password);
        if (!isMatch) {
            return sendError(res, 'Invalid Email or Password', 401);
        }

        // Auto-upgrade plain text passwords to bcrypt
        if (!partner.password.startsWith('$2a$') && !partner.password.startsWith('$2b$')) {
            const rehash = await hashPassword(password);
            await db.collection(collection).updateOne({ _id: partner._id }, { $set: { password: rehash } });
        }

        const payload = {
            id: partner._id.toString(),
            email: partner.email,
            fullName: partner.fullname,
            role: 'partner'
        };

        const token = generateToken(payload, '24h');
        return sendSuccess(res, 'Partner Login Successfully', null, 200, { token });
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Partner Change Password
partnerController.PartnerChangePassword = async (req, res) => {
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

        const collection = "Partner";
        const filter = { _id: new ObjectId(req.partnerInfo.id) };
        const partner = await db.collection(collection).findOne(filter);

        if (!partner) {
            return sendError(res, 'Partner account not found', 404);
        }

        const isMatch = await comparePassword(currentpassword, partner.password);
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

// View Partner Profile
partnerController.ViewPartner = async (req, res) => {
    try {
        const collection = "Partner";
        if (!isValidObjectId(req.partnerInfo.id)) {
            return sendError(res, 'Invalid partner ID', 400);
        }
        const filter = { _id: new ObjectId(req.partnerInfo.id) };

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
                    fullname: 1,
                    email: 1,
                    mobile: 1,
                    state: 1,
                    city: 1,
                    category: 1,
                    subcategory: 1,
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

// Partner Forgot Password
partnerController.PartnerForgotPassword = async (req, res) => {
    try {
        const email = req.body.email ? req.body.email.toLowerCase().trim() : '';
        if (!email) {
            return sendError(res, 'Email is required', 400);
        }

        const collection = "Partner";
        const partner = await db.collection(collection).findOne({ email });

        if (!partner) {
            return sendError(res, 'Invalid Email', 404);
        }

        const otp = crypto.randomInt(100000, 999999);
        const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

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

// Partner Verify OTP
partnerController.PartnerVerfiyOtp = async (req, res) => {
    try {
        const email = req.body.email ? req.body.email.toLowerCase().trim() : '';
        const otpInput = parseInt(req.body.otp, 10);

        if (!email || isNaN(otpInput)) {
            return sendError(res, 'Email and numeric OTP are required', 400);
        }

        const collection = 'Partner';
        const partner = await db.collection(collection).findOne({ email });

        if (!partner) {
            return sendError(res, 'Invalid Email', 404);
        }

        if (!partner.otp || !partner.otpExpiresAt || new Date() > new Date(partner.otpExpiresAt)) {
            await db.collection(collection).updateOne({ email }, { $set: { otp: "", otpExpiresAt: "", otpVerified: false } });
            return sendError(res, 'OTP expired', 400);
        }

        if (partner.otp === otpInput) {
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

// Partner Reset Password
partnerController.PartnerResetPassword = async (req, res) => {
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

        const collection = 'Partner';
        const partner = await db.collection(collection).findOne({ email });

        if (!partner) {
            return sendError(res, 'Partner account not found', 404);
        }

        if (!partner.otpVerified || !partner.otpVerifiedExpiresAt || new Date() > new Date(partner.otpVerifiedExpiresAt)) {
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

// Partner View State
partnerController.PartnerViewState = async (req, res) => {
    try {
        const collection = "State";
        const result = await db.collection(collection).find().toArray();
        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Partner View City by State ID
partnerController.PartnerViewCity = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendError(res, 'Invalid state ID format', 400);
        }

        const collections = "City";
        const documents = await db.collection(collections).find({ stateId: new ObjectId(id) }).toArray();
        return sendSuccess(res, "Document Fetched Successfully", documents);
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

// Delete Partner (Self)
partnerController.DeletePartner = async (req, res) => {
    try {
        const { _id } = req.params;
        if (!isValidObjectId(_id)) {
            return sendError(res, 'Invalid partner ID format', 400);
        }

        if (_id !== req.partnerInfo.id) {
            return sendError(res, 'Access denied: You cannot delete another partner account', 403);
        }

        await db.collection("Partner").deleteOne({ _id: new ObjectId(_id) });
        return sendSuccess(res, "Partner deleted Successful");
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Partner Update Photo
partnerController.UpdatePhoto = async (req, res) => {
    try {
        const uploadResult = await processUploadedPhoto(req.files, 'photo');
        if (!uploadResult.success) {
            return sendError(res, uploadResult.error, 400);
        }

        const filter = { _id: new ObjectId(req.partnerInfo.id) };
        await db.collection("Partner").updateOne(filter, { $set: { photo: uploadResult.dbPath } });

        return sendSuccess(res, 'photo uploaded successfully', { photo: uploadResult.dbPath });
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Edit Info Partner
partnerController.EditInfoPartner = async (req, res) => {
    try {
        const collection = "Partner";
        const filter = { _id: new ObjectId(req.partnerInfo.id) };
        const document = {
            fullname: req.body.fullname,
            email: req.body.email ? req.body.email.toLowerCase().trim() : undefined,
            mobile: req.body.mobile,
            price: req.body.price,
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

// Read Available Slots
partnerController.ReadAvailableSlots = async (req, res) => {
    try {
        let { id, bookingDate } = req.body;
        if (!isValidObjectId(id) || !bookingDate) {
            return sendError(res, 'Valid partner ID and booking date are required', 400);
        }

        const parsedDate = new Date(bookingDate);
        if (isNaN(parsedDate.getTime())) {
            return sendError(res, 'Invalid booking date format', 400);
        }
        const formattedDate = parsedDate.toISOString().slice(0, 10);

        const collection = "Partner";
        const partner = await db.collection(collection).findOne({ _id: new ObjectId(id) });
        if (!partner) {
            return sendError(res, 'Partner not found', 404);
        }

        // Find active/confirmed bookings for this partner on date
        const bookings = await db.collection("Booking").find({
            partnerId: new ObjectId(id),
            date: formattedDate,
            status: { $in: ['Confirmed', 'Active'] }
        }).toArray();

        const bookingIds = bookings.map(b => b._id);

        const bookedSlots = await db.collection("Booking-Details").find({
            booking_id: { $in: bookingIds }
        }).toArray();

        const { starttime, endtime } = partner;
        const generatedSlots = generateHourlySlots(starttime, endtime);
        const availableSlots = markSlotAvailability(generatedSlots, bookedSlots);

        return sendSuccess(res, 'Data Fetched Successfully.', availableSlots, 200, { slots: availableSlots });
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Partner Booking Data
partnerController.PartnerBookingData = async (req, res) => {
    try {
        const collection = "Booking";
        const filter = { partnerId: new ObjectId(req.partnerInfo.id) };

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
                }
            }
        ]).toArray();

        return sendSuccess(res, 'Data fetched successfully', result);
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Change Status Completed - Fixed IDOR & ObjectId bug
partnerController.ChangeStatusCompleted = async (req, res) => {
    try {
        const bookingId = req.params.id;
        if (!isValidObjectId(bookingId)) {
            return sendError(res, 'Invalid booking ID format', 400);
        }

        // BOLA / IDOR Protection: Must match booking ID AND partnerId
        const filter = {
            _id: new ObjectId(bookingId),
            partnerId: new ObjectId(req.partnerInfo.id)
        };

        const updateResult = await db.collection("Booking").updateOne(filter, { $set: { status: 'Completed', updatedAt: new Date() } });
        if (updateResult.matchedCount === 0) {
            return sendError(res, 'Booking not found or not assigned to you', 404);
        }

        return sendSuccess(res, 'Status updated successfully');
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

// Change Status Canceled - Fixed IDOR & ObjectId bug
partnerController.ChangeStatusCanceled = async (req, res) => {
    try {
        const bookingId = req.params.id;
        if (!isValidObjectId(bookingId)) {
            return sendError(res, 'Invalid booking ID format', 400);
        }

        // BOLA / IDOR Protection: Must match booking ID AND partnerId
        const filter = {
            _id: new ObjectId(bookingId),
            partnerId: new ObjectId(req.partnerInfo.id)
        };

        const updateResult = await db.collection('Booking').updateOne(filter, { $set: { status: 'Canceled', updatedAt: new Date() } });
        if (updateResult.matchedCount === 0) {
            return sendError(res, 'Booking not found or not assigned to you', 404);
        }

        await db.collection('Booking-Details').deleteMany({ booking_id: new ObjectId(bookingId) });

        return sendSuccess(res, 'Status updated and booking details deleted successfully');
    } catch (e) {
        return sendError(res, e.message, 500);
    }
};

module.exports = partnerController;
