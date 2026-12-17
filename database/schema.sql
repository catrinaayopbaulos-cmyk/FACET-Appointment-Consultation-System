-- ===========================================================================
-- FACET Appointment Consultation System - MySQL schema (Activity 6)
-- `npm run seed` replaces {{DB_NAME}} with DB_NAME from .env before running.
-- ===========================================================================

CREATE DATABASE IF NOT EXISTS `{{DB_NAME}}`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `{{DB_NAME}}`;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  student_id VARCHAR(64) NOT NULL UNIQUE,
  role ENUM('student', 'faculty', 'secretary', 'admin') NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS faculty (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  department VARCHAR(120) NOT NULL,
  office VARCHAR(200) NOT NULL,
  expertise VARCHAR(255) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_faculty_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS availability (
  id INT AUTO_INCREMENT PRIMARY KEY,
  faculty_id INT NOT NULL,
  avail_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  max_slots INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_time_order CHECK (end_time > start_time),
  CONSTRAINT chk_slots CHECK (max_slots BETWEEN 1 AND 50),
  CONSTRAINT fk_availability_faculty FOREIGN KEY (faculty_id) REFERENCES faculty(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  student_name VARCHAR(150) NOT NULL,
  student_id VARCHAR(64) NOT NULL,
  course_year VARCHAR(100) NOT NULL DEFAULT '',
  email VARCHAR(150) NOT NULL,
  faculty_id INT NOT NULL,
  faculty_name VARCHAR(150) NOT NULL,
  office VARCHAR(200) NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  concern TEXT NOT NULL,
  service_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  status ENUM('Pending', 'Approved', 'Declined', 'Completed') NOT NULL DEFAULT 'Pending',
  queue_number VARCHAR(20) NULL,
  queue_status ENUM('Waiting', 'Serving', 'Completed') NULL,
  counter VARCHAR(50) NULL,
  approved_at DATETIME NULL,
  check_in_token VARCHAR(100) NULL,
  checked_in_at DATETIME NULL,
  called_at DATETIME NULL,
  completed_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_appointment_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_appointment_faculty FOREIGN KEY (faculty_id) REFERENCES faculty(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  title VARCHAR(150) NOT NULL,
  body TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_student ON appointments(student_id);
CREATE INDEX idx_appointments_queue ON appointments(queue_status);
CREATE INDEX idx_availability_date ON availability(avail_date);
CREATE INDEX idx_notifications_user ON notifications(user_id);
