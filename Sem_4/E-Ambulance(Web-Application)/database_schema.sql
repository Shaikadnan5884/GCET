-- ========================================================
-- E-AMBULANCE MYSQL DATABASE SCHEMA
-- ========================================================
-- 1. Create the database (if it doesn't already exist)
CREATE DATABASE IF NOT EXISTS e_ambulance_db2;
USE e_ambulance_db2;

-- 2. Create the users table for ambulance drivers
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    driver_name VARCHAR(150) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert a default demo driver
INSERT INTO users (username, password, driver_name) 
VALUES ('driver1', 'password123', 'John Smith')
ON DUPLICATE KEY UPDATE username=username;

-- 3. Create the trips table
CREATE TABLE IF NOT EXISTS trips (
    id INT AUTO_INCREMENT PRIMARY KEY,
    driver_id INT,
    patient_name VARCHAR(150) NOT NULL,
    condition_problem VARCHAR(255) NOT NULL,
    temperature DECIMAL(5,2) NOT NULL,
    blood_pressure VARCHAR(20) NOT NULL,
    weight DECIMAL(5,2) NOT NULL,
    destination_hospital VARCHAR(255) NOT NULL,
    start_location_lat DECIMAL(10,8),
    start_location_lng DECIMAL(11,8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (driver_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 4. Create the dummy hospital table for email dispatch
CREATE TABLE IF NOT EXISTS dummy_hospital (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hospital_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    address VARCHAR(255) DEFAULT '123 Dummy Street, City',
    latitude DECIMAL(10,8) DEFAULT 20.5937,
    longitude DECIMAL(11,8) DEFAULT 78.9629
);

-- Insert a default dummy hospital
INSERT IGNORE INTO dummy_hospital (id, hospital_name, email, address, latitude, longitude) 
VALUES (1, 'My Dummy Hospital', 'my_hospital@example.com', '123 Emergency Way, Tech City', 20.593684, 78.962880);

-- ========================================================
-- INSTRUCTIONS:
-- 1. Open phpMyAdmin, MySQL Workbench, or your MySQL terminal.
-- 2. Run the above script to create the database and table.
-- 3. Enter your database credentials into `server.js`.
-- ========================================================
