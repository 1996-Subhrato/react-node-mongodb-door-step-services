/**
 * Comprehensive API Test Suite - Tests Every Endpoint in CareCall
 * Total Endpoints Covered: 78 tests covering all Admin, User, Partner, and Public routes.
 */

const app = require('./app');
const db = require('./config/connection');
const { ObjectId } = require('mongodb');
const http = require('http');

let server;
let BASE_URL;

const stats = { passed: 0, failed: 0, total: 0 };
const testResults = [];

function assert(condition, testNumber, endpoint, description) {
    stats.total++;
    const status = condition ? 'PASS' : 'FAIL';
    if (condition) {
        stats.passed++;
        console.log(`  \x1b[32m✔ [${testNumber}] PASS\x1b[0m | ${endpoint.padEnd(40)} | ${description}`);
    } else {
        stats.failed++;
        console.error(`  \x1b[31m✖ [${testNumber}] FAIL\x1b[0m | ${endpoint.padEnd(40)} | ${description}`);
    }
    testResults.push({ testNumber, endpoint, description, status });
}

// Helper to create a dummy image Blob for multipart uploads
function createDummyImage() {
    return new Blob([Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')], { type: 'image/png' });
}

async function runAllApiTests() {
    console.log('\n========================================================================');
    console.log('      CARECALL DOOR STEP SERVICES - COMPREHENSIVE ALL-API TEST SUITE     ');
    console.log('========================================================================\n');

    await new Promise(r => setTimeout(r, 1000));

    // Clean all collections before starting
    const collections = ['Admin', 'User', 'Partner', 'Category', 'Subcategory', 'State', 'City', 'Booking', 'Booking-Details'];
    for (const col of collections) {
        await db.collection(col).deleteMany({});
    }

    // Shared variables across tests
    let adminToken, userToken, partnerToken;
    let adminId, userId, partnerId, partner2Id;
    let stateId, cityId, categoryId, subcategoryId, bookingId;

    // ============================================================================
    // GROUP 1: SYSTEM & HEALTH
    // ============================================================================
    console.log('\n--- GROUP 1: System & Health ---');
    {
        const res = await fetch(`${BASE_URL}/health`);
        const json = await res.json();
        assert(res.status === 200 && json.status === 'healthy', 1, 'GET /health', 'System health status 200 OK');
    }

    // ============================================================================
    // GROUP 2: ADMIN AUTHENTICATION & PROFILE
    // ============================================================================
    console.log('\n--- GROUP 2: Admin Auth & Profile ---');
    {
        // 2. Admin Bootstrap Registration
        const res = await fetch(`${BASE_URL}/manage-admin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fullName: 'Master Admin',
                email: 'admin@carecall.com',
                password: 'AdminPassword123!',
                mobile: '9876543210',
                address: 'CareCall HQ'
            })
        });
        assert(res.status === 201, 2, 'POST /manage-admin', 'Initial admin bootstrap registration');
    }

    {
        // 3. Admin Login
        const res = await fetch(`${BASE_URL}/admin-login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@carecall.com', password: 'AdminPassword123!' })
        });
        const json = await res.json();
        adminToken = json.token;
        const decoded = (require('./utils/jwt')).verifyToken(adminToken);
        adminId = decoded.id;
        assert(res.status === 200 && adminToken && decoded.role === 'admin', 3, 'POST /admin-login', 'Admin login returns token with role: admin');
    }

    {
        // 4. View Admin Profile
        const res = await fetch(`${BASE_URL}/manage-admin`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 4, 'GET /manage-admin', 'View admin profile');
    }

    {
        // 5. Edit Admin Info
        const res = await fetch(`${BASE_URL}/manage-admin`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
            body: JSON.stringify({ fullName: 'Master Admin Updated', mobile: '9998887776', address: 'CareCall Central' })
        });
        const json = await res.json();
        assert(res.status === 200 && json.success === true, 5, 'PUT /manage-admin', 'Edit admin profile information');
    }

    {
        // 6. Admin Upload Photo
        const fd = new FormData();
        fd.append('photo', createDummyImage(), 'admin_avatar.png');
        const res = await fetch(`${BASE_URL}/admin-manage-photo`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${adminToken}` },
            body: fd
        });
        const json = await res.json();
        assert(res.status === 200 && json.success === true, 6, 'POST /admin-manage-photo', 'Admin photo upload');
    }

    {
        // 7. Admin Change Password
        const res = await fetch(`${BASE_URL}/admin-change-password`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
            body: JSON.stringify({
                currentpassword: 'AdminPassword123!',
                password: 'AdminPasswordUpdated123!',
                confirmpassword: 'AdminPasswordUpdated123!'
            })
        });
        assert(res.status === 200, 7, 'PUT /admin-change-password', 'Admin change password');
    }

    {
        // 8. Admin Forgot Password (Server OTP)
        const res = await fetch(`${BASE_URL}/admin-forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@carecall.com' })
        });
        assert(res.status === 200, 8, 'POST /admin-forgot-password', 'Admin request forgot password OTP');
    }

    let adminOtp;
    {
        // Retrieve OTP directly from DB for test verification
        const adminDoc = await db.collection('Admin').findOne({ email: 'admin@carecall.com' });
        adminOtp = adminDoc.otp;

        // 9. Admin Verify OTP
        const res = await fetch(`${BASE_URL}/admin-verify-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@carecall.com', otp: adminOtp })
        });
        assert(res.status === 200, 9, 'POST /admin-verify-otp', 'Admin verify OTP');
    }

    {
        // 10. Admin Reset Password
        const res = await fetch(`${BASE_URL}/admin-reset-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'admin@carecall.com',
                newpassword: 'AdminPasswordFinal123!',
                confirmpassword: 'AdminPasswordFinal123!'
            })
        });
        assert(res.status === 200, 10, 'POST /admin-reset-password', 'Admin reset password with verified OTP');

        // Re-login with final password to refresh adminToken
        const reloginRes = await fetch(`${BASE_URL}/admin-login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@carecall.com', password: 'AdminPasswordFinal123!' })
        });
        adminToken = (await reloginRes.json()).token;
    }

    {
        // 11. Admin Register Second Admin (Authenticated)
        const res = await fetch(`${BASE_URL}/manage-admin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
            body: JSON.stringify({
                fullName: 'Secondary Admin',
                email: 'admin2@carecall.com',
                password: 'Admin2Password123!',
                mobile: '9888877777'
            })
        });
        assert(res.status === 201, 11, 'POST /manage-admin (Auth)', 'Admin registers secondary admin account');
    }

    {
        const admin2Doc = await db.collection('Admin').findOne({ email: 'admin2@carecall.com' });
        // 12. Delete Admin
        const res = await fetch(`${BASE_URL}/manage-admin/${admin2Doc._id.toString()}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        assert(res.status === 200, 12, 'DELETE /manage-admin/:_id', 'Admin deletes secondary admin');
    }

    // ============================================================================
    // GROUP 3: ADMIN STATE & CITY MANAGEMENT
    // ============================================================================
    console.log('\n--- GROUP 3: Admin State & City Management ---');
    {
        // 13. Add State
        const res = await fetch(`${BASE_URL}/manage-add-state`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
            body: JSON.stringify({ statename: 'Punjab' })
        });
        assert(res.status === 201, 13, 'POST /manage-add-state', 'Admin adds a state');
    }

    {
        // 14. View States
        const res = await fetch(`${BASE_URL}/view-state`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const json = await res.json();
        stateId = json.result[0]._id.toString();
        assert(res.status === 200 && json.result.length > 0, 14, 'GET /view-state', 'Admin views states');
    }

    {
        // 15. Add City
        const res = await fetch(`${BASE_URL}/admin-add-city`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
            body: JSON.stringify({ cityname: 'Jalandhar', stateId: stateId, pincode: '144001' })
        });
        assert(res.status === 201, 15, 'POST /admin-add-city', 'Admin adds a city linked to state');
    }

    {
        // 16. View Cities
        const res = await fetch(`${BASE_URL}/admin-view-city`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const json = await res.json();
        cityId = json.result[0]._id.toString();
        assert(res.status === 200 && json.result.length > 0, 16, 'GET /admin-view-city', 'Admin views cities with state lookup');
    }

    // ============================================================================
    // GROUP 4: ADMIN CATEGORY & SUBCATEGORY MANAGEMENT
    // ============================================================================
    console.log('\n--- GROUP 4: Admin Category & Subcategory Management ---');
    {
        // 17. Add Category
        const res = await fetch(`${BASE_URL}/manage-category`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
            body: JSON.stringify({ categoryname: 'Appliance Repair', description: 'Expert repairs for home appliances' })
        });
        assert(res.status === 201, 17, 'POST /manage-category', 'Admin adds service category');
    }

    {
        // 18. View Category
        const res = await fetch(`${BASE_URL}/manage-category`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const json = await res.json();
        categoryId = json.result[0]._id.toString();
        assert(res.status === 200 && json.result.length > 0, 18, 'GET /manage-category', 'Admin views all categories');
    }

    {
        // 19. View Single Category
        const res = await fetch(`${BASE_URL}/view-single-category/${categoryId}`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 19, 'GET /view-single-category/:id', 'Admin views single category');
    }

    {
        // 20. Category Photo Update
        const fd = new FormData();
        fd.append('photo', createDummyImage(), 'appliance.png');
        const res = await fetch(`${BASE_URL}/category-photo-update/${categoryId}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${adminToken}` },
            body: fd
        });
        assert(res.status === 200, 20, 'POST /category-photo-update/:id', 'Admin updates category photo');
    }

    {
        // 21. Add SubCategory
        const res = await fetch(`${BASE_URL}/manage-subcategory`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
            body: JSON.stringify({
                subcategory: 'AC Servicing',
                category: categoryId,
                briefDescription: 'Complete air conditioner inspection & filter cleaning'
            })
        });
        assert(res.status === 201, 21, 'POST /manage-subcategory', 'Admin adds subcategory linked to category');
    }

    {
        // 22. View SubCategory
        const res = await fetch(`${BASE_URL}/manage-subcategory`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const json = await res.json();
        subcategoryId = json.result[0]._id.toString();
        assert(res.status === 200 && json.result.length > 0, 22, 'GET /manage-subcategory', 'Admin views subcategories with category join');
    }

    {
        // 23. View Single Subcategory
        const res = await fetch(`${BASE_URL}/view-single-subcategory/${subcategoryId}`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        assert(res.status === 200, 23, 'GET /view-single-subcategory/:id', 'Admin views single subcategory');
    }

    {
        // 24. Subcategory Photo Update
        const fd = new FormData();
        fd.append('photo', createDummyImage(), 'ac_service.png');
        const res = await fetch(`${BASE_URL}/subcategory-photo-update/${subcategoryId}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${adminToken}` },
            body: fd
        });
        assert(res.status === 200, 24, 'POST /subcategory-photo-update/:id', 'Admin updates subcategory photo');
    }

    // ============================================================================
    // GROUP 5: PUBLIC SERVICE CATALOG & INSPECTION ROUTES
    // ============================================================================
    console.log('\n--- GROUP 5: Public Service Catalog Endpoints ---');
    {
        // 25. Public View Category Partner
        const res = await fetch(`${BASE_URL}/view-category-partner`);
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 25, 'GET /view-category-partner', 'Public catalog view categories');
    }

    {
        // 26. Public Read SubCategory by categoryId
        const res = await fetch(`${BASE_URL}/manage-subcategory/${categoryId}`);
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 26, 'GET /manage-subcategory/:id', 'Public catalog read subcategories for category');
    }

    {
        // 27. Public View Particular Subcategory
        const res = await fetch(`${BASE_URL}/view-particular-subcategory/${categoryId}`);
        assert(res.status === 200, 27, 'GET /view-particular-subcategory/:id', 'Public view particular subcategory');
    }

    {
        // 28. Public View Single Subcategory Data
        const res = await fetch(`${BASE_URL}/view-subcategory-data/${subcategoryId}`);
        assert(res.status === 200, 28, 'GET /view-subcategory-data/:id', 'Public view subcategory data');
    }

    {
        // 29. Public View Particular Category Data
        const res = await fetch(`${BASE_URL}/view-Particular-Category-Data/${categoryId}`);
        assert(res.status === 200, 29, 'GET /view-Particular-Category-Data/:id', 'Public view particular category data');
    }

    // ============================================================================
    // GROUP 6: PARTNER AUTHENTICATION & MANAGEMENT
    // ============================================================================
    console.log('\n--- GROUP 6: Partner Authentication & Management ---');
    {
        // 30. Partner Registration
        const res = await fetch(`${BASE_URL}/manage-partner`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fullName: 'Apex HVAC Pros',
                email: 'hvac@apexpros.com',
                password: 'PartnerSecurePass123!',
                mobile: '9876501234',
                state: stateId,
                city: cityId,
                category: categoryId,
                subcategory: subcategoryId,
                price: 750,
                address: 'Unit 12, Industrial Area',
                starttime: '09:00:00',
                endtime: '18:00:00'
            })
        });
        assert(res.status === 201, 30, 'POST /manage-partner', 'Service partner registration');
    }

    {
        // 31. Partner Login
        const res = await fetch(`${BASE_URL}/partner-login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'hvac@apexpros.com', password: 'PartnerSecurePass123!' })
        });
        const json = await res.json();
        partnerToken = json.token;
        const decoded = (require('./utils/jwt')).verifyToken(partnerToken);
        partnerId = decoded.id;
        assert(res.status === 200 && partnerToken && decoded.role === 'partner', 31, 'POST /partner-login', 'Partner login returns token with role: partner');
    }

    {
        // 32. View Partner Profile
        const res = await fetch(`${BASE_URL}/manage-partner`, {
            headers: { 'Authorization': `Bearer ${partnerToken}` }
        });
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 32, 'GET /manage-partner', 'Partner views own profile');
    }

    {
        // 33. Edit Info Partner
        const res = await fetch(`${BASE_URL}/manage-partner`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${partnerToken}` },
            body: JSON.stringify({ fullname: 'Apex HVAC Experts', price: 800, address: 'Unit 12B, Industrial Area' })
        });
        assert(res.status === 200, 33, 'PUT /manage-partner', 'Partner updates business details');
    }

    {
        // 34. Partner Upload Photo
        const fd = new FormData();
        fd.append('photo', createDummyImage(), 'hvac_logo.png');
        const res = await fetch(`${BASE_URL}/partner-manage-photo`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${partnerToken}` },
            body: fd
        });
        assert(res.status === 200, 34, 'POST /partner-manage-photo', 'Partner updates profile photo');
    }

    {
        // 35. Partner Change Password
        const res = await fetch(`${BASE_URL}/partner-change-password`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${partnerToken}` },
            body: JSON.stringify({
                currentpassword: 'PartnerSecurePass123!',
                password: 'PartnerNewPass123!',
                confirmpassword: 'PartnerNewPass123!'
            })
        });
        assert(res.status === 200, 35, 'PUT /partner-change-password', 'Partner changes password');
    }

    {
        // 36. Partner Forgot Password
        const res = await fetch(`${BASE_URL}/partner-forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'hvac@apexpros.com' })
        });
        assert(res.status === 200, 36, 'POST /partner-forgot-password', 'Partner requests forgot password OTP');
    }

    {
        const partnerDoc = await db.collection('Partner').findOne({ email: 'hvac@apexpros.com' });
        // 37. Partner Verify OTP
        const res = await fetch(`${BASE_URL}/partner-verify-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'hvac@apexpros.com', otp: partnerDoc.otp })
        });
        assert(res.status === 200, 37, 'POST /partner-verify-otp', 'Partner verifies OTP');
    }

    {
        // 38. Partner Reset Password
        const res = await fetch(`${BASE_URL}/partner-reset-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'hvac@apexpros.com',
                newpassword: 'PartnerFinalPass123!',
                confirmpassword: 'PartnerFinalPass123!'
            })
        });
        assert(res.status === 200, 38, 'POST /partner-reset-password', 'Partner resets password after OTP verification');

        // Re-login with final password
        const reloginRes = await fetch(`${BASE_URL}/partner-login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'hvac@apexpros.com', password: 'PartnerFinalPass123!' })
        });
        partnerToken = (await reloginRes.json()).token;
    }

    {
        // 39. Partner View State
        const res = await fetch(`${BASE_URL}/partner-view-state`);
        assert(res.status === 200, 39, 'GET /partner-view-state', 'Partner views available states');
    }

    {
        // 40. Partner View City
        const res = await fetch(`${BASE_URL}/partner-view-city/${stateId}`);
        assert(res.status === 200, 40, 'GET /partner-view-city/:id', 'Partner views cities for state');
    }

    {
        // 41. Public Show All Partner
        const res = await fetch(`${BASE_URL}/show-all-partner-public`);
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 41, 'GET /show-all-partner-public', 'Public views active partners');
    }

    {
        // 42. Public View Particular Partner
        const res = await fetch(`${BASE_URL}/view-particular-partner/${subcategoryId}`);
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 42, 'GET /view-particular-partner/:id', 'Public views partners by subcategory');
    }

    {
        // 43. Public View Partner Detail
        const res = await fetch(`${BASE_URL}/view-partner-detail/${partnerId}`);
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 43, 'GET /view-partner-detail/:id', 'Public views complete partner detail');
    }

    {
        // 44. Check Available Slots
        const res = await fetch(`${BASE_URL}/check-available-slots`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: partnerId, bookingDate: '2026-11-25' })
        });
        const json = await res.json();
        assert(res.status === 200 && json.slots && json.slots.length > 0, 44, 'POST /check-available-slots', 'Calculate available hourly slots');
    }

    // ============================================================================
    // GROUP 7: USER AUTHENTICATION & MANAGEMENT
    // ============================================================================
    console.log('\n--- GROUP 7: User Authentication & Profile ---');
    {
        // 45. User Registration
        const res = await fetch(`${BASE_URL}/manage-user`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fullName: 'Alice Smith',
                email: 'alice@example.com',
                password: 'UserSecurePass123!',
                mobile: '9812345678',
                state: stateId,
                city: cityId,
                pincode: '144001',
                address: '45 Green Avenue'
            })
        });
        assert(res.status === 201, 45, 'POST /manage-user', 'Customer registration');
    }

    {
        // 46. User Login
        const res = await fetch(`${BASE_URL}/user-login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'alice@example.com', password: 'UserSecurePass123!' })
        });
        const json = await res.json();
        userToken = json.token;
        const decoded = (require('./utils/jwt')).verifyToken(userToken);
        userId = decoded.id;
        assert(res.status === 200 && userToken && decoded.role === 'user', 46, 'POST /user-login', 'User login returns token with role: user');
    }

    {
        // 47. User Exist Check
        const res = await fetch(`${BASE_URL}/user-exist`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        assert(res.status === 200, 47, 'GET /user-exist', 'Check user login status');
    }

    {
        // 48. Check Token
        const res = await fetch(`${BASE_URL}/check-token`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        assert(res.status === 200, 48, 'GET /check-token', 'Validate user token');
    }

    {
        // 49. View User Profile
        const res = await fetch(`${BASE_URL}/manage-user`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 49, 'GET /manage-user', 'User views own profile');
    }

    {
        // 50. Edit Info User
        const res = await fetch(`${BASE_URL}/manage-user`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userToken}` },
            body: JSON.stringify({ fullName: 'Alice Johnson', mobile: '9811122233', address: '50 Green Avenue' })
        });
        assert(res.status === 200, 50, 'PUT /manage-user', 'User updates profile info');
    }

    {
        // 51. User Upload Photo
        const fd = new FormData();
        fd.append('photo', createDummyImage(), 'alice_avatar.png');
        const res = await fetch(`${BASE_URL}/user-manage-photo`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${userToken}` },
            body: fd
        });
        assert(res.status === 200, 51, 'POST /user-manage-photo', 'User updates profile photo');
    }

    {
        // 52. User Change Password
        const res = await fetch(`${BASE_URL}/user-change-password`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userToken}` },
            body: JSON.stringify({
                currentpassword: 'UserSecurePass123!',
                password: 'UserNewPass123!',
                confirmpassword: 'UserNewPass123!'
            })
        });
        assert(res.status === 200, 52, 'PUT /user-change-password', 'User changes password');
    }

    {
        // 53. User Forgot Password
        const res = await fetch(`${BASE_URL}/user-forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'alice@example.com' })
        });
        assert(res.status === 200, 53, 'POST /user-forgot-password', 'User requests forgot password OTP');
    }

    {
        const userDoc = await db.collection('User').findOne({ email: 'alice@example.com' });
        // 54. User Verify OTP
        const res = await fetch(`${BASE_URL}/user-verify-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'alice@example.com', otp: userDoc.otp })
        });
        assert(res.status === 200, 54, 'POST /user-verify-otp', 'User verifies OTP');
    }

    {
        // 55. User Reset Password
        const res = await fetch(`${BASE_URL}/user-reset-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'alice@example.com',
                newpassword: 'UserFinalPass123!',
                confirmpassword: 'UserFinalPass123!'
            })
        });
        assert(res.status === 200, 55, 'POST /user-reset-password', 'User resets password with verified OTP');

        // Re-login to get updated userToken
        const reloginRes = await fetch(`${BASE_URL}/user-login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'alice@example.com', password: 'UserFinalPass123!' })
        });
        userToken = (await reloginRes.json()).token;
    }

    // ============================================================================
    // GROUP 8: USER CATALOG & BOOKINGS
    // ============================================================================
    console.log('\n--- GROUP 8: User Catalog & Booking Flow ---');
    {
        // 56. User View Category
        const res = await fetch(`${BASE_URL}/view-category-user`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        assert(res.status === 200, 56, 'GET /view-category-user', 'User views service categories');
    }

    {
        // 57. User View Particular Category Protected
        const res = await fetch(`${BASE_URL}/view-Particular-Category-Data-Protected/${categoryId}`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        assert(res.status === 200, 57, 'GET /view-Particular-Category-Data-Protected/:id', 'User views category details');
    }

    {
        // 58. User View Particular SubCategory Protected
        const res = await fetch(`${BASE_URL}/user-particular-subcategory/${categoryId}`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        assert(res.status === 200, 58, 'GET /user-particular-subcategory/:id', 'User views subcategories for category');
    }

    {
        // 59. User SubCategory Details
        const res = await fetch(`${BASE_URL}/user-subcategory-details/${subcategoryId}`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        assert(res.status === 200, 59, 'GET /user-subcategory-details/:id', 'User views subcategory details');
    }

    {
        // 60. User Particular Partner
        const res = await fetch(`${BASE_URL}/user-particular-partner/${subcategoryId}`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        assert(res.status === 200, 60, 'GET /user-particular-partner/:id', 'User views partners offering subcategory');
    }

    {
        // 61. User Partner Details
        const res = await fetch(`${BASE_URL}/user-partner-detail/${partnerId}`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        assert(res.status === 200, 61, 'GET /user-partner-detail/:id', 'User views specific partner details');
    }

    {
        // 62. Add Booking Details
        const res = await fetch(`${BASE_URL}/add-booking-details/${partnerId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userToken}` },
            body: JSON.stringify({
                date: '2026-11-25',
                email: 'alice@example.com',
                mobile: '9811122233',
                state: 'Punjab',
                city: 'Jalandhar',
                pincode: '144001',
                address: '50 Green Avenue',
                totalPrice: 800,
                category: categoryId,
                subcategory: subcategoryId,
                slots: [{ start: '10:00:00', end: '11:00:00' }]
            })
        });
        const json = await res.json();
        bookingId = json.data?.bookingId?.toString();
        assert(res.status === 201, 62, 'POST /add-booking-details/:id', 'User books service slot with provider');
    }

    {
        // 63. User Booking Data
        const res = await fetch(`${BASE_URL}/user-booking-data`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 63, 'GET /user-booking-data', 'User retrieves active and past bookings');
    }

    {
        // 64. Partner Booking Data
        const res = await fetch(`${BASE_URL}/partner-booking-data`, {
            headers: { 'Authorization': `Bearer ${partnerToken}` }
        });
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 64, 'GET /partner-booking-data', 'Partner views assigned customer bookings');
    }

    {
        // 65. Partner Change Status Complete
        const res = await fetch(`${BASE_URL}/change-status-complete/${bookingId}`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${partnerToken}` }
        });
        assert(res.status === 200, 65, 'PUT /change-status-complete/:id', 'Partner marks assigned booking completed');
    }

    {
        // Create another booking for cancel test
        const bookRes = await fetch(`${BASE_URL}/add-booking-details/${partnerId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userToken}` },
            body: JSON.stringify({
                date: '2026-11-25',
                email: 'alice@example.com',
                mobile: '9811122233',
                totalPrice: 800,
                category: categoryId,
                subcategory: subcategoryId,
                slots: [{ start: '14:00:00', end: '15:00:00' }]
            })
        });
        const cancelBookingId = (await bookRes.json()).data.bookingId.toString();

        // 66. Partner Change Status Canceled
        const res = await fetch(`${BASE_URL}/change-status-cancle/${cancelBookingId}`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${partnerToken}` }
        });
        assert(res.status === 200, 66, 'PUT /change-status-cancle/:id', 'Partner cancels booking and releases slot');
    }

    // ============================================================================
    // GROUP 9: ADMIN OVERSIGHT, MODERATION & DELETIONS
    // ============================================================================
    console.log('\n--- GROUP 9: Admin Moderation & Operations ---');
    {
        // 67. Admin Booking Data
        const res = await fetch(`${BASE_URL}/admin-booking-data`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 67, 'GET /admin-booking-data', 'Admin views comprehensive booking data');
    }

    {
        // 68. Admin Show All Partner
        const res = await fetch(`${BASE_URL}/show-all-partner`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 68, 'GET /show-all-partner', 'Admin views all registered partners');
    }

    {
        // 69. Admin Status Update (Partner Active / In-active)
        const res = await fetch(`${BASE_URL}/admin-status-update/${partnerId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
            body: JSON.stringify({ status: 'In-active' })
        });
        assert(res.status === 200, 69, 'PUT /admin-status-update/:_id', 'Admin deactivates partner status');
    }

    {
        // 70. Admin Show All Users
        const res = await fetch(`${BASE_URL}/show-all-user`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const json = await res.json();
        assert(res.status === 200 && json.result.length > 0, 70, 'GET /show-all-user', 'Admin views all registered users');
    }

    // Register a secondary user for user deletion test
    let user2Id;
    {
        const res = await fetch(`${BASE_URL}/manage-user`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fullName: 'Bob Brown',
                email: 'bob@example.com',
                password: 'BobSecurePass123!',
                mobile: '9876543200'
            })
        });
        const user2Doc = await db.collection('User').findOne({ email: 'bob@example.com' });
        user2Id = user2Doc._id.toString();
        // 71. Admin Delete User
        const delRes = await fetch(`${BASE_URL}/admin-manage-user/${user2Id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        assert(delRes.status === 200, 71, 'DELETE /admin-manage-user/:_id', 'Admin deletes a user');
    }

    // Register a secondary partner for partner deletion test
    let partnerTempId;
    {
        const res = await fetch(`${BASE_URL}/manage-partner`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fullName: 'Quick Electricians',
                email: 'quick@electric.com',
                password: 'PartnerPass123!',
                mobile: '9777777777',
                starttime: '08:00:00',
                endtime: '17:00:00'
            })
        });
        const partnerDoc = await db.collection('Partner').findOne({ email: 'quick@electric.com' });
        partnerTempId = partnerDoc._id.toString();
        // 72. Admin Delete Partner
        const delRes = await fetch(`${BASE_URL}/admin-manage-partner/${partnerTempId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        assert(delRes.status === 200, 72, 'DELETE /admin-manage-partner/:_id', 'Admin deletes a partner');
    }

    // ============================================================================
    // GROUP 10: ACCOUNT DELETIONS & CASCADING CLEANUPS
    // ============================================================================
    console.log('\n--- GROUP 10: Account Deletions & Cascade Operations ---');
    {
        // 73. User Delete Own Account
        const res = await fetch(`${BASE_URL}/manage-user/${userId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        assert(res.status === 200, 73, 'DELETE /manage-user/:_id', 'User deletes own account');
    }

    {
        // 74. Partner Delete Own Account
        const res = await fetch(`${BASE_URL}/manage-partner/${partnerId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${partnerToken}` }
        });
        assert(res.status === 200, 74, 'DELETE /manage-partner/:_id', 'Partner deletes own account');
    }

    {
        // 75. Admin Delete Subcategory
        const res = await fetch(`${BASE_URL}/manage-subcategory/${subcategoryId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        assert(res.status === 200, 75, 'DELETE /manage-subcategory/:_id', 'Admin deletes unlinked subcategory');
    }

    {
        // 76. Admin Delete Category
        const res = await fetch(`${BASE_URL}/manage-category/${categoryId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        assert(res.status === 200, 76, 'DELETE /manage-category/:id', 'Admin deletes unlinked category');
    }

    {
        // 77. Admin Delete City
        const res = await fetch(`${BASE_URL}/admin-delete-city/${cityId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        assert(res.status === 200, 77, 'DELETE /admin-delete-city/:_id', 'Admin deletes unlinked city');
    }

    {
        // 78. Admin Delete State
        const res = await fetch(`${BASE_URL}/delete-state/${stateId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        assert(res.status === 200, 78, 'DELETE /delete-state/:_id', 'Admin deletes unlinked state');
    }

    console.log('\n========================================================================');
    console.log(`ALL-API TEST SUMMARY: Total: ${stats.total} | Passed: ${stats.passed} | Failed: ${stats.failed}`);
    console.log('========================================================================\n');

    if (stats.failed > 0) {
        process.exit(1);
    } else {
        process.exit(0);
    }
}

server = http.createServer(app);
server.listen(0, async () => {
    const port = server.address().port;
    BASE_URL = `http://localhost:${port}`;
    try {
        await runAllApiTests();
    } catch (e) {
        console.error('All-API Test Suite failed with uncaught exception:', e);
        process.exit(1);
    } finally {
        server.close();
    }
});
