# Database Analysis

## Connection
- **Driver**: `mysql2/promise` with connection pool
- **Pool Config**: `connectionLimit: 10`, `waitForConnections: true`, `queueLimit: 0`
- **Database**: `node_vehicle_insurance`

---

## Tables (Inferred from Models & SQL Queries)

### 1. `admins`
| Column     | Type         | Notes                    |
|------------|-------------|--------------------------|
| `id`       | INT (PK, AI) | Primary key              |
| `email`    | VARCHAR      | Unique, used for login   |
| `password` | VARCHAR      | bcrypt hashed            |

### 2. `users` (Customers)
| Column        | Type         | Notes                    |
|---------------|-------------|--------------------------|
| `id`          | INT (PK, AI) | Primary key              |
| `name`        | VARCHAR      |                          |
| `email`       | VARCHAR      | Unique                   |
| `mobile`      | VARCHAR      |                          |
| `password`    | VARCHAR      | Nullable (OTP users)     |
| `is_verified` | BOOLEAN      | Email verified via OTP   |

### 3. `brands`
| Column | Type         | Notes                    |
|--------|-------------|--------------------------|
| `id`   | INT (PK, AI) | Primary key              |
| `name` | VARCHAR      | Brand name               |
| `type` | VARCHAR      | 'car' or 'bike'          |

### 4. `models`
| Column     | Type         | Notes                    |
|------------|-------------|--------------------------|
| `id`       | INT (PK, AI) | Primary key              |
| `brand_id` | INT (FK)     | References brands.id     |
| `name`     | VARCHAR      | Model name               |

### 5. `variants`
| Column       | Type           | Notes                    |
|--------------|---------------|--------------------------|
| `id`         | INT (PK, AI)   | Primary key              |
| `model_id`   | INT (FK)       | References models.id     |
| `name`       | VARCHAR        | Variant name             |
| `base_price` | DECIMAL/INT    | Vehicle base price (default: 500000) |

### 6. `policies_temp` (Pre-payment staging)
| Column             | Type           | Notes                       |
|--------------------|---------------|------------------------------|
| `id`               | INT (PK, AI)   |                              |
| `customer_name`    | VARCHAR        |                              |
| `customer_email`   | VARCHAR        |                              |
| `customer_mobile`  | VARCHAR        |                              |
| `address_line1`    | VARCHAR        |                              |
| `address_line2`    | VARCHAR        | Nullable                     |
| `customer_city`    | VARCHAR        |                              |
| `customer_state`   | VARCHAR        |                              |
| `customer_pincode` | VARCHAR        |                              |
| `variant_id`       | INT (FK)       |                              |
| `vehicle_type`     | VARCHAR        | 'car' or 'bike'              |
| `manufacturing_year`| INT           |                              |
| `fuel_type`        | VARCHAR        | 'petrol', 'diesel', 'electric'|
| `rto_city`         | VARCHAR        |                              |
| `previous_claim`   | VARCHAR        | 'yes' or 'no'               |
| `base_premium`     | DECIMAL        |                              |
| `idv`              | DECIMAL        | Insured Declared Value       |
| `plan_id`          | VARCHAR        | 'basic'/'standard'/'premium' |
| `plan_name`        | VARCHAR        |                              |
| `plan_price`       | DECIMAL        |                              |
| `addons`           | TEXT/JSON      | JSON string array            |
| `addons_cost`      | DECIMAL        |                              |
| `final_premium`    | DECIMAL        |                              |
| `paid_amount`      | DECIMAL        |                              |
| `actual_amount`    | DECIMAL        |                              |
| `payment_id`       | VARCHAR        | Razorpay payment ID          |
| `order_id`         | VARCHAR        | Razorpay order ID            |
| `payment_method`   | VARCHAR        | 'razorpay', 'simulation'     |
| `status`           | VARCHAR        | 'pending', 'paid'            |
| `parent_policy_id` | INT            | For renewals                 |
| `renewal_count`    | INT            | Default: 0                   |
| `created_at`       | TIMESTAMP      | Auto                         |

### 7. `policies` (Finalized policies)
Same schema as `policies_temp` plus:

| Column           | Type           | Notes                         |
|------------------|---------------|-------------------------------|
| `policy_number`  | VARCHAR        | e.g., `POL20260001`          |
| `user_id`        | INT (FK)       | References users.id           |
| `start_date`     | DATE           | Policy start                  |
| `end_date`       | DATE           | Policy end (start + 1 year)   |
| `status`         | VARCHAR        | 'active', 'expired'          |

### 8. `claims`
| Column           | Type           | Notes                         |
|------------------|---------------|-------------------------------|
| `id`             | INT (PK, AI)   |                               |
| `policy_id`      | INT (FK)       | References policies.id        |
| `user_id`        | INT (FK)       | References users.id           |
| `claim_reason`   | VARCHAR/TEXT   |                               |
| `description`    | TEXT           |                               |
| `claim_amount`   | DECIMAL        | Must be ≤ policy IDV          |
| `status`         | ENUM           | 'submitted','under_review','docs_verified','approved','rejected','paid' |
| `current_stage`  | INT            | 1-5                           |
| `payout_amount`  | DECIMAL        | 90% of claim_amount           |
| `payout_status`  | ENUM           | 'pending', 'processed'        |
| `rejection_reason`| TEXT          | Nullable                      |
| `created_at`     | TIMESTAMP      |                               |

### 9. `claim_documents`
| Column              | Type           | Notes                      |
|---------------------|---------------|----------------------------|
| `id`                | INT (PK, AI)   |                            |
| `claim_id`          | INT (FK)       | References claims.id       |
| `file_path`         | VARCHAR        | Relative path              |
| `document_type`     | VARCHAR        | 'RC Copy','Driving License','Damage Photo' |
| `is_verified`       | BOOLEAN        | Default: false             |
| `verification_notes`| TEXT           | Nullable                   |

### 10. `otp_verifications`
| Column      | Type           | Notes                      |
|-------------|---------------|----------------------------|
| `email`     | VARCHAR        |                            |
| `otp`       | VARCHAR        | 6-digit code               |
| `expires_at`| DATETIME       | Created + 5 minutes        |
| `created_at`| TIMESTAMP      |                            |

---

## Table Relationships (ERD)

```
brands (1) ──┬── (N) models
              │
models (1) ──┬── (N) variants
              │
variants (1) ─┼── (N) policies_temp
              └── (N) policies

users (1) ───┬── (N) policies
             └── (N) claims

policies (1) ─┬── (N) claims
              └── (1) policies (self-ref: parent_policy_id → id for renewals)

claims (1) ──── (N) claim_documents
```

---

## Query Patterns

### Direct SQL (No ORM)
All queries use raw SQL via `db.query()` or `db.execute()` with parameterized placeholders (`?`).

### Transaction Usage
- **Policy finalization** (`policyModel.moveToFinal`): Uses `db.getConnection()` + `beginTransaction()` + `commit()`/`rollback()` + `connection.release()` for atomic temp→final migration.

### JOIN Patterns
- **Variant details**: `variants → models → brands` (3-table join)
- **Policy details**: `policies → variants → models → brands` (4-table join)
- **Claims list**: `claims → policies`, `claims → users`
- **Duplicate check**: `policies → users` (by email + variant_id)

### Aggregation Queries (Dashboard)
- `COUNT(*)` for brands, models, variants, policies, active policies
- `SUM(final_premium)` for total revenue
- `ORDER BY ... DESC LIMIT 5` for recent items
