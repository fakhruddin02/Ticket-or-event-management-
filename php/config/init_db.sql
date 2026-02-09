-- Supershop Market System Database Schema
-- Create database if not exists
CREATE DATABASE IF NOT EXISTS supershop_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE supershop_db;

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    category_id INT,
    stock_quantity INT NOT NULL DEFAULT 0,
    image_url VARCHAR(500),
    barcode VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_category (category_id),
    INDEX idx_barcode (barcode)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sales table
CREATE TABLE IF NOT EXISTS sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    customer_name VARCHAR(200),
    notes TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sale items table
CREATE TABLE IF NOT EXISTS sale_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sale_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
    INDEX idx_sale (sale_id),
    INDEX idx_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert sample categories
INSERT INTO categories (name, description) VALUES
('Fruits & Vegetables', 'Fresh fruits and vegetables'),
('Dairy & Eggs', 'Milk, cheese, yogurt, and eggs'),
('Bakery', 'Bread, pastries, and baked goods'),
('Beverages', 'Soft drinks, juices, and water'),
('Snacks', 'Chips, cookies, and snack items'),
('Meat & Seafood', 'Fresh meat and seafood products'),
('Frozen Foods', 'Frozen meals and ice cream'),
('Household', 'Cleaning supplies and household items');

-- Insert sample products
INSERT INTO products (name, description, price, category_id, stock_quantity, image_url, barcode) VALUES
-- Fruits & Vegetables
('Fresh Apples', 'Crisp red apples - 1kg', 3.99, 1, 150, 'assets/apple.jpg', '1001'),
('Bananas', 'Fresh yellow bananas - 1kg', 2.49, 1, 200, 'assets/banana.jpg', '1002'),
('Tomatoes', 'Ripe tomatoes - 1kg', 2.99, 1, 120, 'assets/tomato.jpg', '1003'),
('Carrots', 'Fresh carrots - 1kg', 1.99, 1, 180, 'assets/carrot.jpg', '1004'),

-- Dairy & Eggs
('Fresh Milk', 'Whole milk - 1 liter', 1.99, 2, 100, 'assets/milk.jpg', '2001'),
('Cheddar Cheese', 'Premium cheddar - 500g', 5.99, 2, 75, 'assets/cheese.jpg', '2002'),
('Greek Yogurt', 'Natural yogurt - 500g', 3.49, 2, 90, 'assets/yogurt.jpg', '2003'),
('Farm Eggs', 'Free range eggs - 12 pack', 4.99, 2, 60, 'assets/eggs.jpg', '2004'),

-- Bakery
('White Bread', 'Fresh white bread loaf', 2.29, 3, 80, 'assets/bread.jpg', '3001'),
('Croissants', 'Butter croissants - 6 pack', 4.49, 3, 50, 'assets/croissant.jpg', '3002'),
('Chocolate Cake', 'Rich chocolate cake', 12.99, 3, 25, 'assets/cake.jpg', '3003'),

-- Beverages
('Orange Juice', 'Fresh orange juice - 1L', 3.99, 4, 110, 'assets/orange_juice.jpg', '4001'),
('Cola', 'Cola soft drink - 2L', 2.49, 4, 150, 'assets/cola.jpg', '4002'),
('Mineral Water', 'Natural mineral water - 1.5L', 0.99, 4, 300, 'assets/water.jpg', '4003'),

-- Snacks
('Potato Chips', 'Classic salted chips - 200g', 2.99, 5, 140, 'assets/chips.jpg', '5001'),
('Chocolate Bar', 'Milk chocolate - 100g', 1.49, 5, 200, 'assets/chocolate.jpg', '5002'),
('Cookies', 'Chocolate chip cookies - 300g', 3.49, 5, 100, 'assets/cookies.jpg', '5003'),

-- Meat & Seafood
('Chicken Breast', 'Fresh chicken breast - 1kg', 8.99, 6, 50, 'assets/chicken.jpg', '6001'),
('Ground Beef', 'Premium ground beef - 500g', 6.99, 6, 45, 'assets/beef.jpg', '6002'),
('Salmon Fillet', 'Fresh salmon - 500g', 12.99, 6, 30, 'assets/salmon.jpg', '6003'),

-- Frozen Foods
('Ice Cream', 'Vanilla ice cream - 1L', 5.99, 7, 70, 'assets/icecream.jpg', '7001'),
('Frozen Pizza', 'Pepperoni pizza - 400g', 6.49, 7, 60, 'assets/pizza.jpg', '7002'),

-- Household
('Dish Soap', 'Liquid dish soap - 500ml', 2.99, 8, 100, 'assets/soap.jpg', '8001'),
('Paper Towels', 'Kitchen paper towels - 2 rolls', 3.99, 8, 120, 'assets/towels.jpg', '8002');

-- Insert sample sales for reporting
INSERT INTO sales (total_amount, payment_method, customer_name) VALUES
(45.50, 'Cash', 'John Doe'),
(78.90, 'Card', 'Jane Smith'),
(32.75, 'Mobile Payment', 'Bob Johnson');

INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal) VALUES
(1, 1, 2, 3.99, 7.98),
(1, 5, 3, 1.99, 5.97),
(1, 9, 1, 2.29, 2.29),
(2, 3, 5, 2.99, 14.95),
(2, 11, 2, 3.99, 7.98),
(2, 15, 4, 2.99, 11.96),
(3, 7, 1, 3.49, 3.49),
(3, 12, 2, 2.49, 4.98),
(3, 16, 3, 1.49, 4.47);
