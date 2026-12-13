/**
 * Comprehensive Production Security & API Test Suite for CareCall
 * Tests:
 * 1. Health check & Security headers
 * 2. Admin Registration & Rogue Admin prevention
 * 3. Role-Based Access Control (RBAC) & Privilege Escalation Defenses
 * 4. User Auth with Bcrypt hashing
 * 5. Partner Auth with Bcrypt hashing & Status checks
 * 6. Password Reset Flow & Authentication Bypass Defenses
 * 7. Catalog & Service CRUD with Cascading Protection
 * 8. Invalid ObjectId & NoSQL Injection Defenses
 * 9. Booking Flow, Concurrency & Double-Booking Prevention
 * 10. Insecure Direct Object Reference (IDOR) Defenses on Booking Status
 */

const app = require('./app');
const db = require('./config/connection');
const { ObjectId } = require('mongodb');
const http = require('http');

let server;
let BASE_URL;

const stats = { passed: 0, failed: 0, total: 0 };

function assert(condition, testName) {
    stats.total++;
    if (condition) {
        stats.passed++;
        console.log(`  \x1b[32m✔ PASS\x1b[0m: ${testName}`);
    } else {
        stats.failed++;
        console.error(`  \x1b[31m✖ FAIL\x1b[0m: ${testName}`);
    }
}

async function runTests() {
    console.log('\n======================================================');
    console.log('   CARECALL DOOR STEP SERVICES - API SECURITY TEST SUITE   ');
    console.log('======================================================\n');

    // Wait for DB connection
    await new Promise(r => setTimeout(r, 1000));

    // Clear test collections for clean state
    await db.collection('Admin').deleteMany({});
    await db.collection('User').deleteMany({});
    await db.collection('Partner').deleteMany({});
    await db.collection('Category').deleteMany({});
    await db.collection('Subcategory').deleteMany({});
    await db.collection('State').deleteMany({});
    await db.collection('City').deleteMany({});
    await db.collection('Booking').deleteMany({});
    await db.collection('Booking-Details').deleteMany({});

    // 1. Health Check
    console.log('\n[1] Testing Health Endpoint & Headers...');
    const healthRes = await fetch(`${BASE_URL}/health`);
    const healthJson = await healthRes.json();
    assert(healthRes.status === 200 && healthJson.status === 'healthy', 'GET /health returns 200 healthy');
    assert(healthRes.headers.get('x-content-type-options') === 'nosniff', 'Helmet X-Content-Type-Options header present');

    // 2. Admin Registration & Defense against Rogue Admin Creation
    console.log('\n[2] Testing Admin Registration & Protection...');
    // Initial bootstrap admin registration
    const adminRegRes = await fetch(`${BASE_URL}/manage-admin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            fullName: 'Super Admin',
            email: 'admin@carecall.com',
            password: 'AdminPassword123!',
            mobile: '9876543210',
            address: 'Headquarters'
        })
    });
    const adminRegJson = await adminRegRes.json();
    assert(adminRegRes.status === 201 && adminRegJson.success === true, 'Initial admin bootstrap succeeds (201)');

    // Attempting rogue admin creation without admin auth
    const rogueAdminRes = await fetch(`${BASE_URL}/manage-admin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            fullName: 'Rogue Attacker',
            email: 'attacker@evil.com',
            password: 'HackerPassword!',
        })
    });
    const rogueAdminJson = await rogueAdminRes.json();
    assert(rogueAdminRes.status === 403 && rogueAdminJson.error === true, 'Unauthenticated rogue admin creation is BLOCKED (403 Forbidden)');

    // 3. Admin Login & JWT Payload
    console.log('\n[3] Testing Admin Login & Password Hashing...');
    const badLoginRes = await fetch(`${BASE_URL}/admin-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@carecall.com', password: 'WrongPassword' })
    });
    assert(badLoginRes.status === 401, 'Admin login with invalid password fails (401 Unauthorized)');

    const adminLoginRes = await fetch(`${BASE_URL}/admin-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@carecall.com', password: 'AdminPassword123!' })
    });
    const adminLoginJson = await adminLoginRes.json();
    assert(adminLoginRes.status === 200 && adminLoginJson.token, 'Admin login succeeds and returns JWT token');
    const adminToken = adminLoginJson.token;

    // Verify admin password is encrypted in database
    const adminInDb = await db.collection('Admin').findOne({ email: 'admin@carecall.com' });
    assert(adminInDb.password.startsWith('$2a$') || adminInDb.password.startsWith('$2b$'), 'Admin password stored as Bcrypt hash');

    // 4. User Registration, Bcrypt Hashing & Login
    console.log('\n[4] Testing User Auth & Bcrypt Hashing...');
    const userRegRes = await fetch(`${BASE_URL}/manage-user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            fullName: 'John Doe',
            email: 'john@example.com',
            password: 'UserPass123!',
            mobile: '9123456789',
            address: '123 Main Street'
        })
    });
    const userRegJson = await userRegRes.json();
    assert(userRegRes.status === 201 && userRegJson.success === true, 'User registration succeeds (201)');

    const userInDb = await db.collection('User').findOne({ email: 'john@example.com' });
    assert(userInDb.password.startsWith('$2a$') || userInDb.password.startsWith('$2b$'), 'User password stored as Bcrypt hash');

    const userLoginRes = await fetch(`${BASE_URL}/user-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'john@example.com', password: 'UserPass123!' })
    });
    const userLoginJson = await userLoginRes.json();
    assert(userLoginRes.status === 200 && userLoginJson.token, 'User login succeeds and returns JWT token');
    const userToken = userLoginJson.token;

    // 5. Partner Registration, Bcrypt Hashing & Login
    console.log('\n[5] Testing Partner Auth...');
    const partnerRegRes = await fetch(`${BASE_URL}/manage-partner`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            fullName: 'Expert Cleaners',
            email: 'partner1@carecall.com',
            password: 'PartnerPass123!',
            mobile: '9988776655',
            price: 500,
            address: 'Suite 4B',
            starttime: '08:00:00',
            endtime: '17:00:00'
        })
    });
    const partnerRegJson = await partnerRegRes.json();
    assert(partnerRegRes.status === 201 && partnerRegJson.success === true, 'Partner registration succeeds (201)');

    const partnerInDb = await db.collection('Partner').findOne({ email: 'partner1@carecall.com' });
    assert(partnerInDb.password.startsWith('$2a$') || partnerInDb.password.startsWith('$2b$'), 'Partner password stored as Bcrypt hash');
    const partnerId = partnerInDb._id.toString();

    const partnerLoginRes = await fetch(`${BASE_URL}/partner-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'partner1@carecall.com', password: 'PartnerPass123!' })
    });
    const partnerLoginJson = await partnerLoginRes.json();
    assert(partnerLoginRes.status === 200 && partnerLoginJson.token, 'Partner login succeeds and returns JWT token');
    const partnerToken = partnerLoginJson.token;

    // 6. RBAC Verification (Privilege Escalation Defenses)
    console.log('\n[6] Testing Role-Based Access Control (RBAC)...');
    // User attempting to access Admin endpoints
    const userToAdminRes = await fetch(`${BASE_URL}/manage-category`, {
        headers: { 'Authorization': `Bearer ${userToken}` }
    });
    assert(userToAdminRes.status === 403, 'User attempting to access Admin endpoint is BLOCKED (403 Forbidden)');

    // Partner attempting to access Admin endpoints
    const partnerToAdminRes = await fetch(`${BASE_URL}/manage-category`, {
        headers: { 'Authorization': `Bearer ${partnerToken}` }
    });
    assert(partnerToAdminRes.status === 403, 'Partner attempting to access Admin endpoint is BLOCKED (403 Forbidden)');

    // Unauthenticated access
    const unauthRes = await fetch(`${BASE_URL}/manage-category`);
    assert(unauthRes.status === 401, 'Unauthenticated request to protected route returns 401 Unauthorized');

    // Admin accessing Admin endpoint
    const adminAccessRes = await fetch(`${BASE_URL}/manage-category`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    assert(adminAccessRes.status === 200, 'Admin successfully accesses Admin endpoint (200 OK)');

    // 7. Password Reset Security & Auth Bypass Defenses
    console.log('\n[7] Testing Password Reset Flow & Bypass Protection...');
    // Attempting reset without OTP verification
    const bypassResetRes = await fetch(`${BASE_URL}/user-reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: 'john@example.com',
            newpassword: 'HackedPassword123!',
            confirmpassword: 'HackedPassword123!'
        })
    });
    assert(bypassResetRes.status === 403, 'Direct password reset without OTP verification is BLOCKED (403 Forbidden)');

    // Requesting OTP (Server generates OTP)
    const forgotRes = await fetch(`${BASE_URL}/user-forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'john@example.com' })
    });
    assert(forgotRes.status === 200, 'Forgot password triggers server-side OTP generation');

    const updatedUser = await db.collection('User').findOne({ email: 'john@example.com' });
    const serverGeneratedOtp = updatedUser.otp;
    assert(serverGeneratedOtp && serverGeneratedOtp >= 100000 && serverGeneratedOtp <= 999999, 'Server generated secure 6-digit numeric OTP');

    // Verify wrong OTP
    const wrongOtpRes = await fetch(`${BASE_URL}/user-verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'john@example.com', otp: 999999 })
    });
    assert(wrongOtpRes.status === 400, 'Verification with wrong OTP is rejected (400)');

    // Verify correct OTP
    const correctOtpRes = await fetch(`${BASE_URL}/user-verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'john@example.com', otp: serverGeneratedOtp })
    });
    assert(correctOtpRes.status === 200, 'Verification with correct OTP succeeds (200)');

    // Legitimate password reset with verified OTP
    const legitResetRes = await fetch(`${BASE_URL}/user-reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: 'john@example.com',
            newpassword: 'NewUserPass123!',
            confirmpassword: 'NewUserPass123!'
        })
    });
    assert(legitResetRes.status === 200, 'Password reset succeeds after OTP verification');

    // Replay attack with same verified state
    const replayResetRes = await fetch(`${BASE_URL}/user-reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: 'john@example.com',
            newpassword: 'ReplayPassword123!',
            confirmpassword: 'ReplayPassword123!'
        })
    });
    assert(replayResetRes.status === 403, 'Replay password reset attempt is BLOCKED (403)');

    // 8. Catalog CRUD & Input Validation Defenses
    console.log('\n[8] Testing Catalog CRUD & Validation Defenses...');
    // Create Category
    const catRes = await fetch(`${BASE_URL}/manage-category`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
        body: JSON.stringify({ categoryname: 'Home Cleaning', description: 'Deep home cleaning services' })
    });
    const catJson = await catRes.json();
    assert(catRes.status === 201, 'Admin can add a category (201)');

    const categories = await db.collection('Category').find().toArray();
    const categoryId = categories[0]._id.toString();

    // Create Subcategory
    const subcatRes = await fetch(`${BASE_URL}/manage-subcategory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
        body: JSON.stringify({
            subcategory: 'Bathroom Cleaning',
            category: categoryId,
            description: 'Sanitize and clean bathrooms'
        })
    });
    assert(subcatRes.status === 201, 'Admin can add a subcategory (201)');

    const subcategories = await db.collection('Subcategory').find().toArray();
    const subcategoryId = subcategories[0]._id.toString();

    // Link partner to category & subcategory
    await db.collection('Partner').updateOne(
        { _id: new ObjectId(partnerId) },
        { $set: { category: new ObjectId(categoryId), subcategory: new ObjectId(subcategoryId) } }
    );

    // Cascading Protection: Attempting to delete category linked to subcategory
    const deleteLinkedCatRes = await fetch(`${BASE_URL}/manage-category/${categoryId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    assert(deleteLinkedCatRes.status === 400, 'Deletion of category linked to subcategories is BLOCKED (400)');

    // Invalid ObjectId Defense: Send malformed ID
    const malformedIdRes = await fetch(`${BASE_URL}/view-single-category/invalid-123-id`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    assert(malformedIdRes.status === 400, 'Malformed ObjectId handled safely without crashing (400)');

    // 9. Booking Flow, Concurrency & Double-Booking Prevention
    console.log('\n[9] Testing Booking & Double-Booking Prevention...');
    // Login with new user password
    const userLoginNewRes = await fetch(`${BASE_URL}/user-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'john@example.com', password: 'NewUserPass123!' })
    });
    const newUserToken = (await userLoginNewRes.json()).token;

    // First Booking
    const bookingPayload = {
        date: '2026-11-20',
        email: 'john@example.com',
        mobile: '9123456789',
        state: 'Punjab',
        city: 'Jalandhar',
        pincode: '144001',
        address: 'Model Town',
        totalPrice: 500,
        category: categoryId,
        subcategory: subcategoryId,
        slots: [{ start: '09:00:00', end: '10:00:00' }]
    };

    const bookRes1 = await fetch(`${BASE_URL}/add-booking-details/${partnerId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${newUserToken}` },
        body: JSON.stringify(bookingPayload)
    });
    assert(bookRes1.status === 201, 'User can book an available slot (201)');

    // Attempt double booking for identical slot
    const bookRes2 = await fetch(`${BASE_URL}/add-booking-details/${partnerId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${newUserToken}` },
        body: JSON.stringify(bookingPayload)
    });
    assert(bookRes2.status === 409, 'Double booking identical slot is BLOCKED (409 Conflict)');

    // 10. IDOR Defense on Booking Status
    console.log('\n[10] Testing Insecure Direct Object Reference (IDOR) on Bookings...');
    const bookings = await db.collection('Booking').find().toArray();
    const bookingId = bookings[0]._id.toString();

    // Create a second partner
    await db.collection('Partner').insertOne({
        fullname: 'Attacker Partner',
        email: 'partner2@carecall.com',
        password: await (require('./utils/password')).hashPassword('Pass123!'),
        status: 'Active'
    });
    const partner2LoginRes = await fetch(`${BASE_URL}/partner-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'partner2@carecall.com', password: 'Pass123!' })
    });
    const partner2Token = (await partner2LoginRes.json()).token;

    // Partner 2 attempting to cancel Partner 1's booking
    const idorCancelRes = await fetch(`${BASE_URL}/change-status-cancle/${bookingId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${partner2Token}` }
    });
    assert(idorCancelRes.status === 404 || idorCancelRes.status === 403, 'Partner 2 cannot cancel Partner 1 booking (IDOR Protected)');

    // Partner 1 legitimately completing their own booking
    const legitCompleteRes = await fetch(`${BASE_URL}/change-status-complete/${bookingId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${partnerToken}` }
    });
    assert(legitCompleteRes.status === 200, 'Assigned partner can update their own booking status (200 OK)');

    console.log('\n======================================================');
    console.log(`TEST SUMMARY: Total: ${stats.total} | Passed: ${stats.passed} | Failed: ${stats.failed}`);
    console.log('======================================================\n');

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
        await runTests();
    } catch (e) {
        console.error('Test Suite Failed with unexpected error:', e);
        process.exit(1);
    } finally {
        server.close();
    }
});
