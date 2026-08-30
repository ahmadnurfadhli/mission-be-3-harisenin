-- ==============================================================================
-- DATABASE SCHEMA: Videobelajar E-Learning Platform
-- Target DBMS    : MySQL 8.0+ / MariaDB 10.3+
-- Engine         : InnoDB
-- Character Set  : utf8mb4 (Collation: utf8mb4_unicode_ci)
-- ==============================================================================

-- 1. Create Database if not exists and select it
CREATE DATABASE IF NOT EXISTS db_videobelajar
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_videobelajar;

-- 2. Disable foreign key checks for clean recreation
SET FOREIGN_KEY_CHECKS = 0;

-- 3. Drop existing tables in reverse dependency order
DROP TABLE IF EXISTS payment;
DROP TABLE IF EXISTS `order`;
DROP TABLE IF EXISTS review;
DROP TABLE IF EXISTS user_course;
DROP TABLE IF EXISTS pretest;
DROP TABLE IF EXISTS material;
DROP TABLE IF EXISTS module;
DROP TABLE IF EXISTS course;
DROP TABLE IF EXISTS `user`;
DROP TABLE IF EXISTS course_category;
DROP TABLE IF EXISTS tutor;

-- 4. Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- ==============================================================================
-- TABLE: tutor
-- ==============================================================================
CREATE TABLE tutor (
  tutor_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  role_title VARCHAR(100) NOT NULL,
  avatar_url VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: course_category
-- ==============================================================================
CREATE TABLE course_category (
  category_id SMALLINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: user
-- ==============================================================================
CREATE TABLE `user` (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  fullname VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verification_token VARCHAR(255) NULL,
  gender VARCHAR(10) NULL,
  phone_number VARCHAR(20) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_email (email),
  INDEX idx_user_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: course
-- ==============================================================================
CREATE TABLE course (
  course_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  category_id SMALLINT NOT NULL,
  tutor_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  short_description VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  thumbnail_url VARCHAR(255) NOT NULL,
  price DECIMAL(12, 2) NOT NULL,
  discount_price DECIMAL(12, 2) NULL,
  total_duration_minutes INT NOT NULL,
  language VARCHAR(50) NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_course_category (category_id),
  INDEX idx_course_tutor (tutor_id),
  CONSTRAINT fk_course_category FOREIGN KEY (category_id) 
    REFERENCES course_category(category_id) 
    ON DELETE RESTRICT 
    ON UPDATE CASCADE,
  CONSTRAINT fk_course_tutor FOREIGN KEY (tutor_id) 
    REFERENCES tutor(tutor_id) 
    ON DELETE RESTRICT 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: module
-- ==============================================================================
CREATE TABLE module (
  module_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  course_id BIGINT NOT NULL,
  title VARCHAR(150) NOT NULL,
  order_sequence SMALLINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_module_course (course_id),
  CONSTRAINT fk_module_course FOREIGN KEY (course_id) 
    REFERENCES course(course_id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: material
-- ==============================================================================
CREATE TABLE material (
  material_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  module_id BIGINT NOT NULL,
  title VARCHAR(150) NOT NULL,
  material_type VARCHAR(20) NOT NULL,
  video_url VARCHAR(255) NULL,
  reading_content TEXT NULL,
  duration_minutes SMALLINT NULL,
  total_questions SMALLINT NULL,
  order_sequence SMALLINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_material_module (module_id),
  CONSTRAINT fk_material_module FOREIGN KEY (module_id) 
    REFERENCES module(module_id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: pretest
-- ==============================================================================
CREATE TABLE pretest (
  pretest_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  course_id BIGINT NOT NULL,
  title VARCHAR(150) NOT NULL,
  total_questions SMALLINT NOT NULL,
  passing_score TINYINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pretest_course (course_id),
  CONSTRAINT fk_pretest_course FOREIGN KEY (course_id) 
    REFERENCES course(course_id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: user_course (Enrollments & Progress)
-- ==============================================================================
CREATE TABLE user_course (
  user_course_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  course_id BIGINT NOT NULL,
  completed_modules SMALLINT NOT NULL DEFAULT 0,
  progress_percentage TINYINT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'in_progress',
  certificate_url VARCHAR(255) NULL,
  enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_accessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_uc_user (user_id),
  INDEX idx_uc_course (course_id),
  UNIQUE KEY uq_user_course (user_id, course_id),
  CONSTRAINT fk_uc_user FOREIGN KEY (user_id) 
    REFERENCES `user`(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
  CONSTRAINT fk_uc_course FOREIGN KEY (course_id) 
    REFERENCES course(course_id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: review
-- ==============================================================================
CREATE TABLE review (
  review_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  course_id BIGINT NOT NULL,
  rating TINYINT NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_review_user (user_id),
  INDEX idx_review_course (course_id),
  CONSTRAINT fk_review_user FOREIGN KEY (user_id) 
    REFERENCES `user`(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
  CONSTRAINT fk_review_course FOREIGN KEY (course_id) 
    REFERENCES course(course_id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: order (Transactions)
-- ==============================================================================
CREATE TABLE `order` (
  order_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  invoice_number VARCHAR(50) NOT NULL UNIQUE,
  user_id BIGINT NOT NULL,
  course_id BIGINT NOT NULL,
  course_price DECIMAL(12, 2) NOT NULL,
  admin_fee DECIMAL(12, 2) NOT NULL,
  total_amount DECIMAL(12, 2) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  expired_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_order_invoice (invoice_number),
  INDEX idx_order_user (user_id),
  INDEX idx_order_course (course_id),
  CONSTRAINT fk_order_user FOREIGN KEY (user_id) 
    REFERENCES `user`(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
  CONSTRAINT fk_order_course FOREIGN KEY (course_id) 
    REFERENCES course(course_id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: payment
-- ==============================================================================
CREATE TABLE payment (
  payment_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT NOT NULL UNIQUE,
  payment_type VARCHAR(50) NOT NULL,
  payment_channel VARCHAR(50) NOT NULL,
  va_number VARCHAR(50) NULL,
  amount_paid DECIMAL(12, 2) NOT NULL,
  payment_status VARCHAR(20) NOT NULL DEFAULT 'success',
  paid_at TIMESTAMP NULL,
  INDEX idx_payment_order (order_id),
  CONSTRAINT fk_payment_order FOREIGN KEY (order_id) 
    REFERENCES `order`(order_id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
