# SuperShop Market System

A modern, full-featured supershop market management system built with HTML, CSS, JavaScript, and PHP. Features a beautiful glassmorphic dark theme with real-time inventory tracking, shopping cart, checkout system, and comprehensive admin panel.

## 🌟 Features

### Customer Features
- **Product Catalog**: Browse products with search and category filtering
- **Shopping Cart**: Add/remove items with quantity controls and real-time totals
- **Checkout System**: Multiple payment methods (Cash, Card, Mobile Payment)
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

### Admin Features
- **Product Management**: Full CRUD operations for products
- **Inventory Tracking**: Real-time stock monitoring with low-stock alerts
- **Sales Reports**: Comprehensive analytics with daily/weekly/monthly/yearly views
- **Category Management**: Organize products into categories
- **Payment Analytics**: Track sales by payment method
- **Top Products**: View best-selling items

## 🚀 Installation

### Prerequisites
- PHP 7.4 or higher
- MySQL/MariaDB
- Web server (Apache/Nginx) or PHP built-in server
- Modern web browser

### Setup Steps

1. **Database Setup**
   ```bash
   # Import the database schema
   mysql -u root -p < config/init_db.sql
   ```

2. **Configure Database Connection**
   Edit `config/db_config.php` and update credentials:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_USER', 'your_username');
   define('DB_PASS', 'your_password');
   define('DB_NAME', 'supershop_db');
   ```

3. **Start the Server**
   ```bash
   # Using PHP built-in server
   php -S localhost:8000
   ```

4. **Access the Application**
   Open your browser and navigate to:
   - Homepage: `http://localhost:8000/index.html`
   - Catalog: `http://localhost:8000/catalog.html`
   - Admin Panel: `http://localhost:8000/admin.html`

## 📁 Project Structure

```
supershop/
├── api/                    # PHP API endpoints
│   ├── products.php       # Product CRUD operations
│   ├── categories.php     # Category management
│   ├── inventory.php      # Stock management
│   └── sales.php          # Sales and reporting
├── config/                # Configuration files
│   ├── db_config.php      # Database connection
│   └── init_db.sql        # Database schema
├── assets/                # Product images
├── index.html             # Homepage
├── catalog.html           # Product catalog
├── cart.html              # Shopping cart
├── checkout.html          # Checkout page
├── admin.html             # Admin panel
├── styles.css             # Global styles
├── app.js                 # Main application logic
└── admin.js               # Admin panel logic
```

## 🎨 Design Features

- **Dark Theme**: Modern dark color scheme with vibrant accents
- **Glassmorphism**: Beautiful frosted glass effects
- **Smooth Animations**: Micro-interactions for enhanced UX
- **Gradient Accents**: Eye-catching color gradients
- **Responsive Layout**: Mobile-first design approach
- **Custom Scrollbars**: Styled scrollbars matching the theme

## 🔌 API Endpoints

### Products
- `GET /api/products.php` - Get all products
- `GET /api/products.php?id={id}` - Get single product
- `POST /api/products.php` - Create product
- `PUT /api/products.php` - Update product
- `DELETE /api/products.php?id={id}` - Delete product

### Categories
- `GET /api/categories.php` - Get all categories
- `POST /api/categories.php` - Create category

### Inventory
- `GET /api/inventory.php` - Get inventory status
- `PUT /api/inventory.php` - Update stock

### Sales
- `GET /api/sales.php` - Get sales history
- `GET /api/sales.php?report=true&period={period}` - Get sales report
- `POST /api/sales.php` - Create sale

## 💡 Usage

### For Customers
1. Browse products in the catalog
2. Use search or filter by category
3. Add items to cart
4. Adjust quantities as needed
5. Proceed to checkout
6. Select payment method and complete purchase

### For Administrators
1. Navigate to Admin Panel
2. **Products Tab**: Add, edit, or delete products
3. **Inventory Tab**: Monitor and update stock levels
4. **Sales Tab**: View reports and analytics
5. **Categories Tab**: Manage product categories

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: PHP 7.4+
- **Database**: MySQL/MariaDB
- **Fonts**: Google Fonts (Inter)
- **Design**: Custom CSS with CSS Variables

## 📊 Database Schema

### Tables
- **products**: Product information and inventory
- **categories**: Product categories
- **sales**: Sales transactions
- **sale_items**: Individual items in each sale

## 🔒 Security Features

- Prepared statements for SQL injection prevention
- Input validation on both client and server
- CORS headers for API security
- Transaction support for data integrity

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📝 License

This project is open source and available for educational and commercial use.

## 🤝 Contributing

Contributions are welcome! Feel free to submit issues or pull requests.

## 📧 Support

For questions or support, please open an issue in the repository.

---

**Built with ❤️ for modern retail management**
