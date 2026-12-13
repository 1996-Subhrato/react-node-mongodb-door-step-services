const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Public catalog and service inspection routes
router.get('/view-category-partner', adminController.ViewCategoryPartner);
router.get('/manage-subcategory/:id', adminController.ReadSubCat);
router.get('/show-all-partner-public', adminController.ShowAllPartnerPublic);
router.get('/view-particular-subcategory/:id', adminController.ViewParticularSubcategory);
router.get('/view-particular-partner/:id', adminController.ViewParticularPartner);
router.get('/view-subcategory-data/:id', adminController.ViewSingleSubcategoryData);
router.get('/view-Particular-Category-Data/:id', adminController.ViewParticularCategoryData);
router.get('/view-partner-detail/:id', adminController.ViewPartnerDetail);

module.exports = router;
