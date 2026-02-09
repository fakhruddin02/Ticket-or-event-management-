# WAMP Server Setup Instructions

## ✅ Project Copied Successfully!

Your SuperShop project has been copied to: `C:\wamp64\www\supershop`

## 📋 Next Steps:

### 1. Start WAMP Server
- Look for the WAMP icon in your system tray (bottom-right corner)
- Click on it and select **"Start All Services"**
- Wait until the icon turns **GREEN** (this means Apache and MySQL are running)
- If it's orange, some services aren't running - click to start them

### 2. Import the Database

**Option A - Using phpMyAdmin (Recommended):**
1. Click on WAMP icon → **phpMyAdmin**
2. Or open browser: http://localhost/phpmyadmin
3. Click **"New"** in the left sidebar to create database
4. Database name: `supershop_db`
5. Click **"Create"**
6. Select `supershop_db` from left sidebar
7. Click **"Import"** tab at the top
8. Click **"Choose File"**
9. Navigate to: `C:\wamp64\www\supershop\config\init_db.sql`
10. Click **"Go"** at the bottom
11. You should see "Import has been successfully finished"

**Option B - Using MySQL Console:**
```bash
# Open WAMP → MySQL → MySQL Console
# Enter password (default is empty, just press Enter)

CREATE DATABASE supershop_db;
USE supershop_db;
SOURCE C:/wamp64/www/supershop/config/init_db.sql;
```

### 3. Verify Database Configuration

The default WAMP settings should work, but verify in:
`C:\wamp64\www\supershop\config\db_config.php`

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');  // Default WAMP has no password
define('DB_NAME', 'supershop_db');
```

### 4. Access Your Website

Open your browser and go to:

**Homepage:** http://localhost/supershop/index.html

**Other Pages:**
- Catalog: http://localhost/supershop/catalog.html
- Cart: http://localhost/supershop/cart.html
- Checkout: http://localhost/supershop/checkout.html
- Admin Panel: http://localhost/supershop/admin.html

**Test API:**
- http://localhost/supershop/api/products.php
- Should return JSON with products

## 🔧 Troubleshooting

**WAMP Icon is Red/Orange:**
- Port 80 might be in use (Skype, IIS, etc.)
- Right-click WAMP → Tools → Use a port other than 80
- Or stop conflicting services

**Database Connection Error:**
- Make sure MySQL service is running (WAMP icon should be green)
- Verify database was imported successfully
- Check credentials in `config/db_config.php`

**404 Not Found:**
- Verify files are in `C:\wamp64\www\supershop`
- Make sure Apache is running
- Try: http://localhost (should show WAMP homepage)

## 🎉 You're All Set!

Once WAMP is running and database is imported, your SuperShop system is ready to use!

---

**Need help?** Check the main README.md or SETUP.md files.
