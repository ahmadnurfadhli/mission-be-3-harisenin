-- ==============================================================================
-- DATABASE SEEDER: Videobelajar E-Learning Platform Sample Data
-- Target DBMS    : MySQL 8.0+ / MariaDB 10.3+
-- Description    : Concise, realistic dummy data in relational dependency order.
-- ==============================================================================

USE db_videobelajar;

-- Disable foreign key checks during batch insertion
SET FOREIGN_KEY_CHECKS = 0;

-- 1. SEED TUTORS
INSERT INTO tutor (tutor_id, name, role_title, avatar_url) VALUES
(1, 'Alex Wijaya, S.Kom., M.T.', 'Senior Full-Stack Engineer at TechCorp', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300'),
(2, 'Sarah Jenkins, B.Des.', 'Lead Product Designer at CreativeStudio', 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300'),
(3, 'Budi Santoso, M.B.A.', 'Head of Growth Marketing at E-Commerce Indonesia', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300'),
(4, 'Maria Chen, M.Sc.', 'Principal Data Scientist at AI Labs', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300'),
(5, 'Rian Pratama, S.T.', 'Lead DevOps & Cloud Architect', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 2. SEED COURSE CATEGORIES
INSERT INTO course_category (category_id, name) VALUES
(1, 'Web Development'),
(2, 'UI/UX Design'),
(3, 'Digital Marketing'),
(4, 'Data Science & AI'),
(5, 'Cloud & DevOps')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 3. SEED USERS
INSERT INTO `user` (id, fullname, username, email, gender, phone_number, password, is_verified) VALUES
(1, 'Ahmad Nur Fadhli', 'ahmadfadhli', 'ahmad.fadhli@example.com', 'male', '081234567890', '$2b$10$wKkGzT1vP9B456jKLmnOp.dummyHashedPasswordString1', 1),
(2, 'Jessica Angelina', 'jessica_ang', 'jessica.angelina@example.com', 'female', '081298765432', '$2b$10$wKkGzT1vP9B456jKLmnOp.dummyHashedPasswordString2', 1),
(3, 'Dimas Arya Putra', 'dimasarya', 'dimas.arya@example.com', 'male', '081377889900', '$2b$10$wKkGzT1vP9B456jKLmnOp.dummyHashedPasswordString3', 1),
(4, 'Siti Nurhaliza', 'sitinurhaliza', 'siti.nurhaliza@example.com', 'female', '081566778899', '$2b$10$wKkGzT1vP9B456jKLmnOp.dummyHashedPasswordString4', 1),
(5, 'Kevin Sanjaya', 'kevinsanjaya', 'kevin.sanjaya@example.com', 'male', '081911223344', '$2b$10$wKkGzT1vP9B456jKLmnOp.dummyHashedPasswordString5', 1)
ON DUPLICATE KEY UPDATE fullname=VALUES(fullname);

-- 4. SEED COURSES
INSERT INTO course (course_id, category_id, tutor_id, title, short_description, description, thumbnail_url, price, discount_price, total_duration_minutes, language, is_published) VALUES
(1, 1, 1, 'Mastering Backend Engineering with Node.js, Express, and MySQL', 'Pelajari arsitektur backend REST API modern dari nol hingga production ready.', 'Kursus komprehensif backend engineering menggunakan Node.js dan Express.js. Anda akan mempelajari arsitektur RESTful API, perancangan database MySQL relasional, query optimization, otentikasi JWT, validasi data, serta deployment.', 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800', 499000.00, 249000.00, 480, 'Bahasa Indonesia', 1),
(2, 2, 2, 'UI/UX Design Masterclass: Figma to Interactive Prototypes', 'Kuasai fundamental desain antarmuka, design system, dan user testing.', 'Belajar langkah demi langkah menciptakan desain UI yang estetis, modern, dan functional. Mulai dari user research, wireframing, pembuatan design tokens, komponen modular di Figma, hingga micro-interactions dan usability testing.', 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800', 450000.00, 299000.00, 360, 'Bahasa Indonesia', 1),
(3, 3, 3, 'Full Funnel Digital Marketing & Performance Ads Mastery', 'Strategi teruji mengakselerasi pertumbuhan bisnis melalui Meta & Google Ads.', 'Pelajari ekosistem digital marketing end-to-end: audience segmentation, copywriting persuasif, tracking pixel, Conversion API, campaign scaling, A/B testing, dan optimasi ROI/ROAS iklan.', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800', 399000.00, 199000.00, 300, 'Bahasa Indonesia', 1),
(4, 4, 4, 'Practical Data Science & Machine Learning with Python', 'Eksplorasi data, feature engineering, dan implementasi model predictive analytics.', 'Panduan praktis data science modern. Pelajari NumPy, Pandas, visualisasi data interaktif, statistical analysis, algoritma supervised & unsupervised machine learning, dan model evaluation.', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800', 550000.00, 349000.00, 540, 'Bahasa Indonesia', 1),
(5, 5, 5, 'Cloud DevOps: Docker, Kubernetes & CI/CD Automation Pipeline', 'Otomatisasi deployment aplikasi skala besar dengan arsitektur cloud modern.', 'Bangun pipeline deployment otomatis dengan Docker containerization, orkestrasi Kubernetes, GitHub Actions CI/CD, Nginx reverse proxy, dan monitoring server.', 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800', 600000.00, 399000.00, 420, 'Bahasa Indonesia', 1)
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- 5. SEED MODULES
INSERT INTO module (module_id, course_id, title, order_sequence) VALUES
(1, 1, 'Pengenalan Node.js & Arsitektur RESTful API', 1),
(2, 1, 'Database Modeling & Relational Design MySQL', 2),
(3, 1, 'Membangun CRUD Controller & Middleware Express', 3),
(4, 2, 'Fundamental Desain UI/UX & Design Thinking', 1),
(5, 2, 'Design System & Component Library di Figma', 2),
(6, 3, 'Dasar-Dasar Digital Marketing & Market Research', 1),
(7, 3, 'Optimasi Meta Ads & Google Search Ads', 2),
(8, 4, 'Python Data Analysis dengan Pandas & NumPy', 1),
(9, 4, 'Membangun Model Machine Learning Pertama', 2),
(10, 5, 'Docker Containerization untuk Web Apps', 1)
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- 6. SEED MATERIALS
INSERT INTO material (material_id, module_id, title, material_type, video_url, reading_content, duration_minutes, total_questions, order_sequence) VALUES
(1, 1, 'Pengantar Ekosistem Node.js & Event Loop', 'video', 'https://videobelajar.id/videos/nodejs-intro.mp4', NULL, 15, NULL, 1),
(2, 1, 'Prinsip-Prinsip RESTful API Architecture', 'reading', NULL, 'REST (Representational State Transfer) adalah gaya arsitektur standar industri untuk membangun web service berbasis HTTP methods: GET, POST, PUT, DELETE.', 10, NULL, 2),
(3, 2, 'Merancang Skema Database Relasional dengan MySQL', 'video', 'https://videobelajar.id/videos/mysql-modeling.mp4', NULL, 25, NULL, 1),
(4, 2, 'Normalisasi Database 1NF, 2NF, dan 3NF', 'reading', NULL, 'Normalisasi adalah proses pengorganisasian data dalam database untuk mengurangi redundansi dan meningkatkan integritas data.', 15, NULL, 2),
(5, 3, 'Implementasi Router & Controller Pattern di Express', 'video', 'https://videobelajar.id/videos/express-controller.mp4', NULL, 30, NULL, 1),
(6, 4, 'Konsep User Centered Design & Heuristic Evaluation', 'video', 'https://videobelajar.id/videos/ux-principles.mp4', NULL, 20, NULL, 1),
(7, 5, 'Membuat Auto-layout & Design Tokens di Figma', 'video', 'https://videobelajar.id/videos/figma-tokens.mp4', NULL, 35, NULL, 1),
(8, 6, 'Menentukan Target Audience & Buyer Persona', 'reading', NULL, 'Buyer persona adalah representasi semi-fiktif dari pelanggan ideal Anda berdasarkan data riil riset pasar.', 12, NULL, 1),
(9, 7, 'Setup Meta Pixel & Conversion Tracking', 'video', 'https://videobelajar.id/videos/meta-pixel.mp4', NULL, 25, NULL, 1),
(10, 8, 'Manipulasi DataFrame dan Data Cleaning', 'video', 'https://videobelajar.id/videos/pandas-cleaning.mp4', NULL, 40, NULL, 1),
(11, 9, 'Regresi Linier & Logistic Regression', 'video', 'https://videobelajar.id/videos/ml-regression.mp4', NULL, 45, NULL, 1),
(12, 10, 'Dockerfile & Multi-stage Build Optimization', 'video', 'https://videobelajar.id/videos/docker-builds.mp4', NULL, 30, NULL, 1)
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- 7. SEED PRETESTS
INSERT INTO pretest (pretest_id, course_id, title, total_questions, passing_score) VALUES
(1, 1, 'Pretest: Evaluasi Dasar JavaScript & Backend Node.js', 15, 70),
(2, 2, 'Pretest: Pemahaman Prinsip Visual & Teori Warna', 10, 65),
(3, 3, 'Pretest: Evaluasi Fundamental Marketing & Funneling', 10, 60),
(4, 4, 'Pretest: Dasar Statistika & Logika Pemrograman Python', 12, 70),
(5, 5, 'Pretest: Pengetahuan Jaringan & Linux Command Line', 10, 65)
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- 8. SEED USER COURSES (Enrollments)
INSERT INTO user_course (user_course_id, user_id, course_id, completed_modules, progress_percentage, status, certificate_url) VALUES
(1, 1, 1, 3, 100, 'completed', 'https://videobelajar.id/certificates/CERT-NODE-001.pdf'),
(2, 1, 2, 1, 50, 'in_progress', NULL),
(3, 2, 2, 2, 100, 'completed', 'https://videobelajar.id/certificates/CERT-UIUX-002.pdf'),
(4, 3, 3, 1, 50, 'in_progress', NULL),
(5, 4, 4, 0, 0, 'in_progress', NULL)
ON DUPLICATE KEY UPDATE progress_percentage=VALUES(progress_percentage);

-- 9. SEED REVIEWS
INSERT INTO review (review_id, user_id, course_id, rating, comment) VALUES
(1, 1, 1, 5, 'Materi backend-nya sangat terstruktur dan mudah dipahami! Contoh kasus RESTful API dan integrasi MySQL-nya sangat membantu proyek saya.'),
(2, 2, 2, 5, 'Penjelasan UI/UX dari Kak Sarah sangat komprehensif. Figma design system dijelaskan secara detail dan aplikatif.'),
(3, 3, 3, 4, 'Materi digital ads sangat bagus, khususnya pembahasan mengenai conversion API dan ROAS scaling.'),
(4, 1, 2, 5, 'Kursus UI/UX yang luar biasa! Menghubungkan riset pengguna langsung ke high-fidelity prototype.'),
(5, 4, 4, 5, 'Tutor sangat responsif dan materi Pandas serta machine learning dijelaskan dengan sangat intuitif.')
ON DUPLICATE KEY UPDATE comment=VALUES(comment);

-- 10. SEED ORDERS
INSERT INTO `order` (order_id, invoice_number, user_id, course_id, course_price, admin_fee, total_amount, status, expired_at) VALUES
(1, 'INV-20260826-001', 1, 1, 249000.00, 5000.00, 254000.00, 'success', DATE_ADD(NOW(), INTERVAL 1 DAY)),
(2, 'INV-20260826-002', 1, 2, 299000.00, 5000.00, 304000.00, 'success', DATE_ADD(NOW(), INTERVAL 1 DAY)),
(3, 'INV-20260826-003', 2, 2, 299000.00, 5000.00, 304000.00, 'success', DATE_ADD(NOW(), INTERVAL 1 DAY)),
(4, 'INV-20260826-004', 3, 3, 199000.00, 5000.00, 204000.00, 'success', DATE_ADD(NOW(), INTERVAL 1 DAY)),
(5, 'INV-20260826-005', 5, 5, 399000.00, 5000.00, 404000.00, 'pending', DATE_ADD(NOW(), INTERVAL 1 DAY))
ON DUPLICATE KEY UPDATE status=VALUES(status);

-- 11. SEED PAYMENTS
INSERT INTO payment (payment_id, order_id, payment_type, payment_channel, va_number, amount_paid, payment_status, paid_at) VALUES
(1, 1, 'bank_transfer', 'BCA_VA', '8801234567890123', 254000.00, 'success', NOW()),
(2, 2, 'qris', 'GOPAY', NULL, 304000.00, 'success', NOW()),
(3, 3, 'bank_transfer', 'MANDIRI_VA', '8901234567890124', 304000.00, 'success', NOW()),
(4, 4, 'credit_card', 'VISA', NULL, 204000.00, 'success', NOW()),
(5, 5, 'bank_transfer', 'BNI_VA', '8201234567890125', 404000.00, 'pending', NULL)
ON DUPLICATE KEY UPDATE payment_status=VALUES(payment_status);

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;
