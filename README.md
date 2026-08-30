# EduCourse App — RESTful API Backend

A production-ready RESTful API backend for **EduCourse** (videobelajar e-learning platform) built with **Node.js**, **Express.js**, and **MySQL** (`mysql2/promise`).

---

## 📌 Project Overview

EduCourse provides a scalable backend infrastructure for managing online courses, user authentication, email verification, catalog filtering/sorting, and multipart file uploads. The backend implements MVC architecture with separated concerns across routes, controllers, middlewares, services, and database pooling.

### 🌟 Completed Core Features (Steps 1 to 7):

1. **Step 1: Database Schema & Migration**
   - MySQL relational database schema with 11 entities (`user`, `course`, `course_category`, `tutor`, `module`, `material`, `pretest`, `user_course`, `review`, `order`, `payment`).
   - Updated `user` table structure with `BIGINT AUTO_INCREMENT` primary key (`id`), unique `username`, `is_verified` boolean flag, and `verification_token` column.
2. **Step 2: User Registration (`POST /register`)**
   - Secure password hashing using **bcrypt** (10 salt rounds).
   - Unique email and username validation.
   - Generates a unique UUID v4 verification token.
3. **Step 3: Email Verification Service (`GET /verify-email`)**
   - Transports verification emails via **Nodemailer** (SMTP / Ethereal).
   - Validates query parameter token (`?token=...`), marks `is_verified = 1`, and clears the consumed token.
4. **Step 4: User Authentication & JWT (`POST /login`)**
   - Secure credential validation using `bcrypt.compare()`.
   - Issues signed **JSON Web Tokens (JWT)** with configurable expiration (e.g. 24h).
5. **Step 5: JWT Authentication Middleware (`authMiddleware.js`)**
   - Verifies `Authorization: Bearer <token>` request header.
   - Returns `401 Unauthorized` for missing/malformed tokens and `403 Forbidden` for invalid or expired tokens.
6. **Step 6: Course Query & Filtering (`GET /course`)**
   - Protected endpoint requiring JWT Bearer token.
   - Flexible query parameters: `search` (course title/description LIKE query), `topic` (category ID filter), and `sortBy` (`price_asc`, `price_desc`, `latest`, `rating`, `popular`).
7. **Step 7: Multipart File Upload Service (`POST /upload`)**
   - Handled via **Multer** with disk storage saving directly to the root `uploads/` directory.
   - Validates allowed image extensions/mimetypes (JPEG, JPG, PNG, WEBP, GIF, SVG) and enforces a 10MB file size limit.
   - Serves uploaded media statically at `/uploads/<filename>`.

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory by copying `.env.example`:

```bash
cp .env.example .env
```

| Key | Description | Default / Example Value |
|---|---|---|
| `PORT` | HTTP server listening port | `5000` |
| `NODE_ENV` | Application environment (`development` / `production` / `test`) | `development` |
| `BASE_URL` | Base server URL for verification links & static assets | `http://localhost:5000` |
| `DB_HOST` | MySQL database host | `localhost` |
| `DB_PORT` | MySQL database port | `3306` |
| `DB_USER` | MySQL database username | `root` |
| `DB_PASSWORD` | MySQL database password | `""` (empty for default XAMPP/local) |
| `DB_NAME` | MySQL database name | `db_videobelajar` |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens | `educourse_jwt_secret_key_2026_super_secure` |
| `JWT_EXPIRES_IN` | Expiration time for JWT access tokens | `24h` |
| `SMTP_HOST` | SMTP server host for Nodemailer | `smtp.ethereal.email` |
| `SMTP_PORT` | SMTP server port | `587` |
| `SMTP_SECURE` | SMTP SSL/TLS connection (`true` / `false`) | `false` |
| `SMTP_USER` | SMTP authentication username / email | `your_smtp_user` |
| `SMTP_PASS` | SMTP authentication password | `your_smtp_password` |
| `EMAIL_FROM` | Default sender email header | `"EduCourse Platform" <no-reply@educourse.com>` |

---

## 🚀 API Endpoints

### Primary Endpoints Table

| Method | Endpoint | Protection | Description | Query / Body Parameters |
|---|---|---|---|---|
| `POST` | `/register` | Public | Register a new user with bcrypt password hashing & UUID token generation | Body: `{ fullname, username, email, password, gender?, phone_number? }` |
| `GET` | `/verify-email` | Public | Email verification endpoint | Query: `?token=<uuid_token>` |
| `POST` | `/login` | Public | User authentication & JWT token generation | Body: `{ email, password }` |
| `GET` | `/course` | **Bearer Token (JWT)** | Get filtered & sorted course catalog | Query: `?search=...&topic=...&sortBy=price_asc\|price_desc\|latest\|rating\|popular` |
| `POST` | `/upload` | Public | Upload image file using Multer into `uploads/` | Multipart Form-Data (field: `file`) |

> **Note**: Primary endpoints are accessible at both root (e.g. `/register`, `/course`) and `/api` prefix (e.g. `/api/register`, `/api/courses`).

---

### Request & Response Examples

#### 1. User Registration (`POST /register`)
- **Request Body**:
  ```json
  {
    "fullname": "Jane Doe",
    "username": "janedoe",
    "email": "jane@example.com",
    "password": "Password123!",
    "gender": "Female",
    "phone_number": "081234567890"
  }
  ```
- **Response (`201 Created`)**:
  ```json
  {
    "status": "success",
    "message": "User registered successfully. Please verify your email using the sent verification token.",
    "data": {
      "id": 1,
      "user_id": 1,
      "fullname": "Jane Doe",
      "username": "janedoe",
      "email": "jane@example.com",
      "is_verified": false,
      "verification_token": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
    }
  }
  ```

---

#### 2. Email Verification (`GET /verify-email?token=...`)
- **Request**:
  ```http
  GET /verify-email?token=a1b2c3d4-e5f6-7890-abcd-ef1234567890 HTTP/1.1
  Host: localhost:5000
  ```
- **Response (`200 OK`)**:
  ```json
  {
    "status": "success",
    "message": "Email Verified Successfully",
    "data": {
      "id": 1,
      "user_id": 1,
      "fullname": "Jane Doe",
      "username": "janedoe",
      "email": "jane@example.com",
      "is_verified": true
    }
  }
  ```

---

#### 3. User Login (`POST /login`)
- **Request Body**:
  ```json
  {
    "email": "jane@example.com",
    "password": "Password123!"
  }
  ```
- **Response (`200 OK`)**:
  ```json
  {
    "status": "success",
    "message": "Login successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": 1,
        "user_id": 1,
        "fullname": "Jane Doe",
        "username": "janedoe",
        "email": "jane@example.com",
        "is_verified": true
      }
    }
  }
  ```

---

#### 4. Get Course Catalog (`GET /course`)
- **Headers**:
  ```http
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  ```
- **Query Parameters**:
  - `search` (optional): search text matching title or description (e.g. `javascript`)
  - `topic` (optional): category ID (e.g. `1`)
  - `sortBy` (optional): `price_asc`, `price_desc`, `latest`, `rating`, `popular`
- **Request**:
  ```http
  GET /course?search=web&topic=1&sortBy=latest HTTP/1.1
  Host: localhost:5000
  Authorization: Bearer <JWT_TOKEN>
  ```
- **Response (`200 OK`)**:
  ```json
  {
    "status": "success",
    "message": "Courses fetched successfully",
    "total": 1,
    "data": [
      {
        "course_id": 1,
        "category_id": 1,
        "category_name": "Web Development",
        "tutor_id": 1,
        "tutor_name": "John Instructor",
        "tutor_role": "Senior Full-Stack Engineer",
        "tutor_avatar": "https://example.com/avatar.jpg",
        "title": "Mastering Fullstack Web Development",
        "short_description": "Learn modern web development from scratch.",
        "description": "Comprehensive course covering Node.js, Express, React, and MySQL.",
        "thumbnail_url": "/uploads/course_thumb.png",
        "price": 500000,
        "discount_price": 350000,
        "total_duration_minutes": 720,
        "language": "Indonesian",
        "is_published": 1,
        "average_rating": "4.9",
        "total_reviews": 12,
        "total_enrolled": 45
      }
    ]
  }
  ```

---

#### 5. Multipart File Upload (`POST /upload`)
- **Headers**: `Content-Type: multipart/form-data`
- **Form Field**: `file` (Binary Image File)
- **Response (`201 Created`)**:
  ```json
  {
    "status": "success",
    "message": "File uploaded successfully",
    "data": {
      "filename": "sample_avatar-1788053420533-303441545.png",
      "originalname": "sample_avatar.png",
      "mimetype": "image/png",
      "size": 87266,
      "path": "/uploads/sample_avatar-1788053420533-303441545.png",
      "filePath": "/uploads/sample_avatar-1788053420533-303441545.png"
    }
  }
  ```

---

### Additional Modular Entity Endpoints

| Resource | Endpoints | Description |
|---|---|---|
| **Categories** | `GET/POST /api/categories`, `GET/PUT/DELETE /api/categories/:id` | Manage course categories |
| **Tutors** | `GET/POST /api/tutors`, `GET/PUT/DELETE /api/tutors/:id` | Manage instructors & bios |
| **Modules** | `GET/POST /api/modules`, `GET/PUT/DELETE /api/modules/:id`, `/api/modules/:id/materials` | Course chapters & materials |
| **Orders** | `GET/POST /api/orders`, `GET/DELETE /api/orders/:id`, `POST /api/orders/:id/pay` | Transactions, invoices & checkout |
| **Users** | `GET/POST /api/users`, `GET/PUT/DELETE /api/users/:id`, `/api/users/:id/courses` | User profiles & course enrollments |

---

## 📁 Project Structure

```text
videobelajar-mission-be-3/
├── database/
│   ├── schema.sql              # MySQL DDL schema (11 relational tables)
│   └── seed.sql                # Seed data for testing and development
├── scripts/
│   ├── test_endpoints.js       # HTTP integration test suite
│   ├── test_multipart_upload.js# Multipart form-data file upload test
│   └── verify_all.js           # Unit & module verification script
├── src/
│   ├── app.js                  # Express application setup & middleware stack
│   ├── config/
│   │   └── db.js               # MySQL2 connection pooling (Promise-based)
│   ├── controllers/
│   │   ├── authController.js   # Register, login & email verification logic
│   │   ├── categoryController.js
│   │   ├── courseController.js # Course catalog with filtering & sorting
│   │   ├── moduleController.js
│   │   ├── orderController.js
│   │   ├── tutorController.js
│   │   ├── uploadController.js # File upload response handler
│   │   └── userController.js
│   ├── middlewares/
│   │   └── authMiddleware.js   # JWT token Bearer validation middleware
│   ├── routes/
│   │   ├── api.js              # Central routes (Auth, Course, Upload)
│   │   ├── categoryRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── moduleRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── tutorRoutes.js
│   │   └── userRoutes.js
│   └── services/
│       ├── emailService.js     # Nodemailer email dispatch service
│       └── uploadService.js    # Multer disk storage configuration
├── uploads/
│   └── .gitkeep                # Kept tracked while ignored files remain untracked
├── .env.example                # Environment variables template
├── .gitignore                  # Strict ignore rules for .env, node_modules, and uploads
├── package.json
└── README.md
```

---

## 🛠️ Setup & Installation Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- [MySQL Server](https://dev.mysql.com/) / XAMPP / MariaDB (running on port `3306`)
- `npm` (Node Package Manager)

---

### Step 1: Install Dependencies
Open your terminal inside the project directory and install required npm packages:

```bash
npm install
```

---

### Step 2: Configure Environment Variables
Copy `.env.example` to create your local `.env` configuration:

```bash
# On Windows PowerShell / Command Prompt
copy .env.example .env

# On Linux / macOS / Bash
cp .env.example .env
```

Open `.env` and configure your database credentials and secret key:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=db_videobelajar
JWT_SECRET=educourse_jwt_secret_key_2026_super_secure
```

---

### Step 3: Database Setup

Ensure your MySQL server is running, then create and seed the database using the provided SQL files:

#### Method A: Using MySQL CLI
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

#### Method B: Using phpMyAdmin / HeidiSQL / DBeaver
1. Open your database management tool.
2. Import and execute `database/schema.sql` to initialize the database and tables.
3. Import and execute `database/seed.sql` to populate sample data.

---

### Step 4: Run the Server

#### Development Mode (with Nodemon hot-reload)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

The server will start at: **`http://localhost:5000`**

---

### Step 5: Testing & Verification

Run the automated verification scripts to validate all 7 steps:

```bash
# 1. Run all unit and schema verification tests
node scripts/verify_all.js

# 2. Run HTTP endpoint integration tests
node scripts/test_endpoints.js

# 3. Run multipart file upload integration test
node scripts/test_multipart_upload.js
```

---

## 🔒 Security Best Practices

- **Password Security**: Passwords are never stored in plaintext and are hashed using `bcrypt` with salt rounds = 10.
- **JWT Protection**: Protected routes require valid JSON Web Tokens in the `Authorization` header.
- **File Upload Security**: Uploads are filtered by allowed image extensions and MIME types with a strict 10MB size limit.
- **Git Security**: Sensitive `.env` credentials, uploaded assets (`uploads/*`), and `node_modules/` are strictly ignored in `.gitignore`. Only `.env.example` and `uploads/.gitkeep` are tracked.
