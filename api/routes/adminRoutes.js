const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { adminAuthMiddleware } = require('../middlewares/authMiddleware');
const { authLimiter } = require('../middlewares/rateLimiter');

// Admin Auth & Account Management
router.post('/manage-admin', adminController.AdminRegistration);
router.post('/admin-login', authLimiter, adminController.AdminLogin);
router.get('/manage-admin', adminAuthMiddleware, adminController.ViewAdmin);
router.put('/manage-admin', adminAuthMiddleware, adminController.EditInfoAdmin);
router.delete('/manage-admin/:_id', adminAuthMiddleware, adminController.DeleteAdmin);
router.put('/admin-change-password', adminAuthMiddleware, adminController.AdminChangePassword);
router.post('/admin-manage-photo', adminAuthMiddleware, adminController.UpdatePhoto);

// Admin Forgot & Reset Password
router.post('/admin-forgot-password', authLimiter, adminController.AdminForgotPassword);
router.post('/admin-verify-otp', authLimiter, adminController.AdminVerfiyOtp);
router.post('/admin-reset-password', authLimiter, adminController.AdminResetPassword);

// Category Management
router.post('/manage-category', adminAuthMiddleware, adminController.AddCategory);
router.get('/manage-category', adminAuthMiddleware, adminController.ViewCategory);
router.get('/view-single-category/:id', adminAuthMiddleware, adminController.ViewSingleCategory);
router.post('/category-photo-update/:id', adminAuthMiddleware, adminController.CategoryUpdatePhoto);
router.delete('/manage-category/:id', adminAuthMiddleware, adminController.DeleteCategory);

// Subcategory Management
router.post('/manage-subcategory', adminAuthMiddleware, adminController.AddSubCategory);
router.get('/manage-subcategory', adminAuthMiddleware, adminController.ViewSubCategory);
router.get('/view-single-subcategory/:id', adminAuthMiddleware, adminController.ViewSingleSubcategory);
router.post('/subcategory-photo-update/:id', adminAuthMiddleware, adminController.SubcategoryUpdatePhoto);
router.delete('/manage-subcategory/:_id', adminAuthMiddleware, adminController.DeleteSubCategory);

// User & Partner Management by Admin
router.get('/show-all-partner', adminAuthMiddleware, adminController.ShowAllPartner);
router.delete('/admin-manage-partner/:_id', adminAuthMiddleware, adminController.AdminDeletePartner);
router.put('/admin-status-update/:_id', adminAuthMiddleware, adminController.AdminStatusUpdate);
router.get('/show-all-user', adminAuthMiddleware, adminController.ShowAllUser);
router.delete('/admin-manage-user/:_id', adminAuthMiddleware, adminController.AdminDeleteUser);

// State & City Management
router.post('/manage-add-state', adminAuthMiddleware, adminController.AdminState);
router.get('/view-state', adminAuthMiddleware, adminController.ViewState);
router.delete('/delete-state/:_id', adminAuthMiddleware, adminController.DeleteState);
router.post('/admin-add-city', adminAuthMiddleware, adminController.AdminAddCity);
router.get('/admin-view-city', adminAuthMiddleware, adminController.Viewcity);
router.delete('/admin-delete-city/:_id', adminAuthMiddleware, adminController.DeleteCity);

// Booking Data
router.get('/admin-booking-data', adminAuthMiddleware, adminController.AdminBookingData);

module.exports = router;
