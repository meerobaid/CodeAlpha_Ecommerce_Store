 CREATE DATABASE ecommerce_db;
         USE ecommerce_db;
CREATE TABLE IF NOT EXISTS `Products` (
    `id` INTEGER NOT NULL auto_increment,
    `name` VARCHAR(255) NOT NULL,
    `price` FLOAT NOT NULL,
    `imageUrl` VARCHAR(255) NOT NULL,
    `description` TEXT NOT NULL,
    PRIMARY KEY (`id`)
);
INSERT INTO `Products` (`id`, `name`, `price`, `imageUrl`, `description`) VALUES
(1, 'Classic Crewneck T-Shirt', 24.99, 'https://placehold.co/400x400/f1f5f9/334155?text=T-Shirt', 'A timeless classic...'),
(2, 'Slim-Fit Denim Jeans', 89.99, 'https://placehold.co/400x400/e2e8f0/334155?text=Jeans', 'Our best-selling slim-fit jeans...'),
(3, 'Leather Biker Jacket', 249.99, 'https://placehold.co/400x400/d1d5db/334155?text=Jacket', 'Make a statement...'),
(4, 'Canvas High-Top Sneakers', 75.00, 'https://placehold.co/400x400/94a3b8/334155?text=Sneakers', 'The perfect everyday sneakers...'),
(5, 'Wool Beanie', 29.50, 'https://placehold.co/400x400/e5e7eb/334155?text=Beanie', 'Stay warm with this soft beanie...'),
(6, 'Modern Chrono Watch', 180.00, 'https://placehold.co/400x400/cbd5e1/334155?text=Watch', 'A sleek and modern watch...'),
(7, 'Traveler\'s Backpack', 120.00, 'https://placehold.co/400x400/becaf0/334155?text=Backpack', 'Designed for the modern traveler...'),
(8, 'Polarized Aviator Sunglasses', 65.00, 'https://placehold.co/400x400/d1d5db/334155?text=Sunglasses', 'Classic aviator sunglasses...');

