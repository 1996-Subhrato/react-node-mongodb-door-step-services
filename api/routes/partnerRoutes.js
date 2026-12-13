const express = require('express');
const router = express.Router();
const partnerController = require('../controllers/partnerController');
const { partnerAuthMiddleware } = require('../middlewares/authMiddleware');
const { authLimiter } = require('../middlewares/rateLimiter');

// Partner Auth & Password
router.post('/manage-partner', partnerController.PartnerRegistration);
router.post('/partner-login', authLimiter, partnerController.PartnerLogin);
router.post('/partner-forgot-password', authLimiter, partnerController.PartnerForgotPassword);
router.post('/partner-verify-otp', authLimiter, partnerController.PartnerVerfiyOtp);
router.post('/partner-reset-password', authLimiter, partnerController.PartnerResetPassword);
router.put('/partner-change-password', partnerAuthMiddleware, partnerController.PartnerChangePassword);

// Partner Profile
router.get('/manage-partner', partnerAuthMiddleware, partnerController.ViewPartner);
router.put('/manage-partner', partnerAuthMiddleware, partnerController.EditInfoPartner);
router.delete('/manage-partner/:_id', partnerAuthMiddleware, partnerController.DeletePartner);
router.post('/partner-manage-photo', partnerAuthMiddleware, partnerController.UpdatePhoto);

// Partner Location Helpers
router.get('/partner-view-state', partnerController.PartnerViewState);
router.get('/partner-view-city/:id', partnerController.PartnerViewCity);

// Partner Slots & Bookings
router.post('/check-available-slots', partnerController.ReadAvailableSlots);
router.get('/partner-booking-data', partnerAuthMiddleware, partnerController.PartnerBookingData);
router.put('/change-status-complete/:id', partnerAuthMiddleware, partnerController.ChangeStatusCompleted);
router.put('/change-status-cancle/:id', partnerAuthMiddleware, partnerController.ChangeStatusCanceled);

module.exports = router;
