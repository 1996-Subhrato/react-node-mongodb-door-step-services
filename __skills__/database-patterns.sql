-- DATABASE PATTERNS & TEMPLATES

-- 1. Table Creation Pattern
-- Note: Use TIMESTAMP for auditing. Use ENUM for fixed states.
CREATE TABLE items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    user_id INT NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 2. Parameterized Query Patterns (Node.js mysql2)

-- Fetching with JOINS and Nesting
-- Pattern: Select flat fields then map in JS for objects.
SELECT pr.*, c.name as car_name, s.name as seller_name
FROM purchase_requests pr
JOIN cars c ON pr.car_id = c.id
JOIN sellers s ON pr.seller_id = s.id
WHERE pr.user_id = ?;

-- Aggregations
SELECT COUNT(*) as total, status 
FROM purchase_requests 
WHERE user_id = ? 
GROUP BY status;

-- Pagination Pattern
SELECT * FROM cars 
WHERE status = 'Available' 
LIMIT ? OFFSET ?;

-- 3. Naming Conventions
-- Tables: plural_nouns (users, cars, purchase_requests)
-- Foreign Keys: entity_id (user_id, car_id)
-- Specs: camelCase (fuelType, transmissionType) to match frontend objects
