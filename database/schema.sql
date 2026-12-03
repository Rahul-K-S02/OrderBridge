-- OrderBridge Database Schema
-- Run this file to initialize the database

CREATE DATABASE IF NOT EXISTS orderbridge;
USE orderbridge;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('USER', 'ADMIN') DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    category VARCHAR(50),
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('PENDING','CONFIRMED','SHIPPED','DELIVERED','CANCELLED') DEFAULT 'PENDING',
    payment_status VARCHAR(20) DEFAULT 'NOT_REQUIRED',
    razorpay_order_id VARCHAR(100) UNIQUE,
    razorpay_payment_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Sample Data
INSERT INTO products (name, description, price, stock, category) VALUES
('Laptop Pro 15', 'High-performance laptop for developers', 75000.00, 10, 'electronics'),
('Wireless Mouse', 'Ergonomic wireless mouse with long battery', 1500.00, 50, 'electronics'),
('Mechanical Keyboard', 'RGB mechanical keyboard for typing enthusiasts', 5000.00, 30, 'electronics'),
('USB-C Hub 7-in-1', 'Multiport adapter with HDMI, USB, SD card', 2500.00, 40, 'electronics'),
('Monitor 27 inch', '4K IPS display monitor', 25000.00, 15, 'electronics'),
('Running Shoes', 'Lightweight and breathable running shoes', 4500.00, 25, 'sports'),
('Yoga Mat Premium', 'Non-slip premium yoga and exercise mat', 1200.00, 60, 'sports'),
('Whey Protein 1kg', 'Chocolate flavored whey protein supplement', 2800.00, 35, 'sports'),
('Python Programming Book', 'Learn Python from scratch to advanced', 500.00, 100, 'books'),
('Coffee Maker Deluxe', 'Auto drip coffee maker with timer', 3500.00, 20, 'home');

-- Admin user (password: admin123)
INSERT INTO users (username, email, password, role) VALUES
('admin', 'admin@orderbridge.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lihO', 'ADMIN');

SELECT 'Database initialized successfully!' as message;
