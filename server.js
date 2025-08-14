// --- Imports ---
const express = require('express');
const cors = require('cors');
const { Sequelize, DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// --- Initializations ---
const app = express();
const PORT = 3001;
const JWT_SECRET = 'your_super_secret_key_that_is_long_and_random'; 

// --- Middleware ---
app.use(cors()); 
app.use(express.json()); 

// --- MySQL Connection using Sequelize ---
// Replace 'your_mysql_password' with your actual MySQL credentials.
const sequelize = new Sequelize('ecommerce_db', 'root', 'obaidashraf', {
    host: 'localhost',
    dialect: 'mysql'
});

// --- Sequelize Model Definitions ---

// Product Model
const Product = sequelize.define('Product', {
    name: { type: DataTypes.STRING, allowNull: false },
    price: { type: DataTypes.FLOAT, allowNull: false },
    imageUrl: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false }
}, { timestamps: false });

// User Model
const User = sequelize.define('User', {
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, { timestamps: true });


// --- API Routes ---

// Product Routes
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.findAll();
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching products' });
    }
});

// --- Authentication Routes ---

// Register a new user
app.post('/api/register', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
    }

    try {
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(409).json({ message: 'User with this email already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            email,
            password: hashedPassword
        });

        res.status(201).json({ id: newUser.id, email: newUser.email });

    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({ message: 'Server error during registration.' });
    }
});

// Login an existing user
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
    }

    try {
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({ token });

    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: 'Server error during login.' });
    }
});


// --- Server Activation & Database Sync ---
async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('Connection to MySQL has been established successfully.');

        await sequelize.sync(); 
        console.log("All models were synchronized successfully.");

        await seedDatabase();

        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Unable to connect to the database or start the server:', error);
    }
}

// --- Seeding the Database ---
// --- Seeding the Database ---
async function seedDatabase() {
    try {
        const productCount = await Product.count();
        if (productCount === 0) {
            console.log('No products found. Seeding database...');
            const initialProducts = [
                { id: 1, name: 'Classic Crewneck T-Shirt', price: 24.99, imageUrl: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1887&q=80', description: 'A timeless classic...' },
                { id: 2, name: 'Slim-Fit Denim Jeans', price: 89.99, imageUrl: 'https://images.unsplash.com/photo-1602293589914-95e45827c908?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1887&q=80', description: 'Our best-selling slim-fit jeans...' },
                { id: 3, name: 'Leather Biker Jacket', price: 249.99, imageUrl: 'https://images.unsplash.com/photo-1591047139829-d919b5ca245a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1974&q=80', description: 'Make a statement...' },
                { id: 4, name: 'Canvas High-Top Sneakers', price: 75.00, imageUrl: 'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1965&q=80', description: 'The perfect everyday sneakers...' },
                { id: 5, name: 'Wool Beanie', price: 29.50, imageUrl: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1915&q=80', description: 'Stay warm with this soft beanie...' },
                { id: 6, name: 'Modern Chrono Watch', price: 180.00, imageUrl: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1888&q=80', description: 'A sleek and modern watch...' },
                { id: 7, name: 'Traveler\'s Backpack', price: 120.00, imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb6e0e5c8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1887&q=80', description: 'Designed for the modern traveler...' },
                { id: 8, name: 'Polarized Aviator Sunglasses', price: 65.00, imageUrl: 'https://images.unsplash.com/photo-1577803645773-f96470509666?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1935&q=80', description: 'Classic aviator sunglasses...' }
            ];
            await Product.bulkCreate(initialProducts);
            console.log('Database seeded successfully!');
        }
    } catch (error) {
        console.error('Error seeding database:', error);
    }
}

// Start the entire application
startServer();
