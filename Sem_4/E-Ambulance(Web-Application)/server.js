const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname))); // Serve all HTML/CSS/JS files from this directory directly

// ==========================================
// DATABASE SETUP (REPLACE PLACEHOLDERS)
// ==========================================
const dbConfig = {
    host: 'localhost', // Do not append :3306 here, use the port parameter below
    port: 3306,
    user: 'root',
    password: '',
    database: 'e_ambulance_db2',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Create a connection pool instead of a single connection for better stability
const pool = mysql.createPool(dbConfig);

// ==========================================
// API ROUTES
// ==========================================

// Test database connection route
app.get('/api/test-db', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        connection.release();
        res.json({ success: true, message: 'Database connected successfully!' });
    } catch (error) {
        console.error("Database connection failed:", error);
        res.status(500).json({ success: false, message: 'Database connection failed', error: error.message });
    }
});

// Endpoint for Driver Login
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ success: false, message: 'Username and password required' });
        }

        const [rows] = await pool.execute('SELECT id, username, driver_name FROM users WHERE username = ? AND password = ?', [username, password]);

        if (rows.length > 0) {
            // Successful login
            res.json({ success: true, user: rows[0] });
        } else {
            // Invalid credentials
            res.status(401).json({ success: false, message: 'Invalid username or password' });
        }
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ success: false, message: 'Server error during login', error: error.message });
    }
});

// Endpoint to Save Trip and Patient Details
app.post('/api/trips', async (req, res) => {
    try {
        const {
            driver_id,
            patient_name,
            condition_problem,
            temperature,
            blood_pressure,
            weight,
            destination_hospital,
            start_location_lat,
            start_location_lng
        } = req.body;

        const query = `
            INSERT INTO trips (
                driver_id,
                patient_name, 
                condition_problem, 
                temperature, 
                blood_pressure, 
                weight, 
                destination_hospital, 
                start_location_lat, 
                start_location_lng
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            driver_id || null,
            patient_name || null,
            condition_problem || null,
            temperature || null,
            blood_pressure || null,
            weight || null,
            destination_hospital || null,
            start_location_lat || null,
            start_location_lng || null
        ];

        const [result] = await pool.execute(query, values);

        res.json({
            success: true,
            message: 'Trip details saved to database successfully',
            trip_id: result.insertId
        });

    } catch (error) {
        console.error("Failed to insert trip:", error);
        res.status(500).json({
            success: false,
            message: 'Failed to save to database',
            error: error.message
        });
    }
});

// Endpoint to fetch dummy hospital email and fields
app.get('/api/dummy-hospital', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT hospital_name, email, address, latitude, longitude FROM dummy_hospital LIMIT 1');
        if (rows.length > 0) {
            res.json({ success: true, data: rows[0] });
        } else {
            res.json({ 
                success: true, 
                data: { 
                    hospital_name: 'Test Hospital', 
                    email: 'hospital_dispatch@example.com',
                    address: '123 Default St',
                    latitude: 20.5937,
                    longitude: 78.9629
                } 
            });
        }
    } catch (error) {
        console.error("Dummy hospital error:", error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`=========================================`);
    console.log(`🚑 E-Ambulance Server running successfully`);
    console.log(`=========================================`);
    console.log(`Local Access: http://localhost:${port}`);
    console.log(`Ensure you have created the MySQL Database and updated dbConfig.`);
});
