CREATE DATABASE shopping_cart;

CREATE TABLE categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100)
    );

INSERT INTO categories (name) VALUES
    ('Clothing'),
    ('Accessories'),
    ('Electronics');

CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255),
    price DECIMAL(10,2),
    category_id INT,
    FOREIGN KEY (category_id) REFERENCES categories(id)
    );

INSERT INTO products (name, price, category_id) VALUES
    ('T-Shirt', 350.00, 1),
    ('Hoodies', 700.00, 1),
    ('Hat', 250.00, 1),
    ('Watch', 850.00, 2),
    ('Bag', 640.00, 2),
    ('Belt', 230.00, 2),
    ('Powerbank', 500.00, 3);

CREATE TABLE campaigns (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100),
    category VARCHAR(20),
    type VARCHAR(30),
    value DECIMAL(10,2),
    target_category_id INT,
    min_amount DECIMAL(10,2),
    FOREIGN KEY (target_category_id) REFERENCES categories(id)
    );

INSERT INTO campaigns (name, category, type, value, target_category_id, min_amount) VALUES
    ('Discount 50 THB', 'coupon', 'fixed', 50.00, NULL, NULL),
    ('Discount 10%', 'coupon', 'percentage', 10.00, NULL, NULL),
    ('Ontop Clothing 15%', 'ontop', 'category', 15.00, 1, NULL),
    ('Ontop Accessories 10%', 'ontop', 'category', 10.00, 2, NULL),
    ('Ontop Electronics 5%', 'ontop', 'category', 5.00, 3, NULL),
    ('Use points', 'ontop', 'points', 20.00, NULL, NULL),
    ('Discount 100 THB at every 500', 'seasonal', 'seasonal', 100.00, NULL, 500.00);