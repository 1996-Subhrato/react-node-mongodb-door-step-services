# Backend Patterns: Route → Controller → DB

Follow this pattern to create any new functionality.

## 1. Route Layer (`routes/example.js`)
Define the endpoint and attach validation/auth middleware.

```javascript
const express = require('express');
const router = express.Router();
const controller = require('../controllers/exampleController');
const { body } = require('express-validator');
const { validate } = require('../middleware/validationMiddleware');
const { AuthorizeUser } = require('../middleware/authMiddleware');

router.post('/create', [
    AuthorizeUser,
    body('name').notEmpty().withMessage('Name is required'),
    validate
], controller.createItem);

module.exports = router;
```

## 2. Controller Layer (`controllers/exampleController.js`)
Handle the logic, database interaction, and response.

```javascript
const pool = require('../mysql.config');

const exampleController = {};

exampleController.createItem = async (req, res) => {
    try {
        const { name } = req.body;
        const userId = req.user.id; // From Auth Middleware

        const query = 'INSERT INTO items (name, user_id) VALUES (?, ?)';
        const [result] = await pool.execute(query, [name, userId]);

        res.status(201).json({
            success: true,
            message: "Item created successfully",
            data: { id: result.insertId, name }
        });
    } catch (e) {
        res.status(500).json({ 
            success: false, 
            message: "Internal Server Error", 
            error: e.message 
        });
    }
};

module.exports = exampleController;
```

## 3. Database Layer (Native SQL)
Standardized JOIN pattern for fetching related data.

```sql
SELECT pr.*, c.name as car_name, s.name as seller_name
FROM purchase_requests pr
JOIN cars c ON pr.car_id = c.id
JOIN sellers s ON pr.seller_id = s.id
WHERE pr.user_id = ?
ORDER BY pr.createdAt DESC
```

### Pattern for Updating JSON-like Dynamic Fields
```javascript
const fields = Object.keys(updateData).map(key => `${key} = ?`).join(', ');
const values = Object.values(updateData);
values.push(id);

await pool.execute(`UPDATE users SET ${fields} WHERE id = ?`, values);
```
