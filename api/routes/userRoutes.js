const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { userAuthMiddleware } = require('../middlewares/authMiddleware');
const { authLimiter } = require('../middlewares/rateLimiter');

// User Auth & Password
router.post('/manage-user', userController.UserRegistration);
router.post('/user-login', authLimiter, userController.UserLogin);
router.post('/user-forgot-password', authLimiter, userController.UserForgotPassword);
router.post('/user-verify-otp', authLimiter, userController.UserVerfiyOtp);
router.post('/user-reset-password', authLimiter, userController.UserResetPassword);
router.put('/user-change-password', userAuthMiddleware, userController.UserChangePassword);

// User Profile
router.get('/manage-user', userAuthMiddleware, userController.ViewUser);
router.put('/manage-user', userAuthMiddleware, userController.EditInfoUser);
router.delete('/manage-user/:_id', userAuthMiddleware, userController.DeleteUser);
router.post('/user-manage-photo', userAuthMiddleware, userController.UpdatePhoto);
router.get('/user-exist', userAuthMiddleware, userController.UserExist);
router.get('/check-token', userAuthMiddleware, userController.CheckToken);

// User Catalog & Provider Services
router.get('/view-category-user', userAuthMiddleware, userController.ViewCategoryUser);
router.get('/view-Particular-Category-Data-Protected/:id', userAuthMiddleware, userController.ViewParticularCategoryProtected);
router.get('/user-particular-subcategory/:id', userAuthMiddleware, userController.ViewParticularSubCategoryProtected);
router.get('/user-subcategory-details/:id', userAuthMiddleware, userController.UserSubCategoryDetails);
router.get('/user-particular-partner/:id', userAuthMiddleware, userController.UserParticularPartner);
router.get('/user-partner-detail/:id', userAuthMiddleware, userController.UserPartnerDetails);

// Booking
router.post('/add-booking-details/:id', userAuthMiddleware, userController.AddBookingDetails);
router.get('/user-booking-data', userAuthMiddleware, userController.UserBookingData);

module.exports = router;
