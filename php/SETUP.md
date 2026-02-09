# SuperShop - Quick Setup Guide

## ⚠️ PHP Required

This application requires PHP to run the backend APIs. You have several options:

## Option 1: Install PHP (Recommended)

### Download PHP for Windows:
1. Visit: https://windows.php.net/download/
2. Download "VS16 x64 Thread Safe" ZIP
3. Extract to `C:\php`
4. Add `C:\php` to system PATH
5. Restart terminal and run: `php -S localhost:8000`

## Option 2: Install XAMPP (Easiest)

### Download XAMPP:
1. Visit: https://www.apachefriends.org/
2. Download and install XAMPP
3. Copy the project folder to `C:\xampp\htdocs\supershop`
4. Start Apache and MySQL from XAMPP Control Panel
5. Import database: Open phpMyAdmin → Import `config/init_db.sql`
6. Access: http://localhost/supershop/index.html

## Option 3: Use Python HTTP Server (Frontend Only)

**Note**: This will only show the frontend. Backend APIs won't work without PHP.

```bash
# In the project directory
python -m http.server 8000
```

Then open: http://localhost:8000/index.html

## Option 4: Use Node.js http-server (Frontend Only)

```bash
# Install http-server globally
npm install -g http-server

# Run in project directory
http-server -p 8000
```

## Recommended: Install XAMPP

For the easiest setup with full functionality:

1. **Download XAMPP**: https://www.apachefriends.org/download.html
2. **Install** with default settings
3. **Copy project** to `C:\xampp\htdocs\supershop`
4. **Start services** in XAMPP Control Panel:
   - Click "Start" for Apache
   - Click "Start" for MySQL
5. **Setup database**:
   - Click "Admin" next to MySQL (opens phpMyAdmin)
   - Click "Import" tab
   - Choose `config/init_db.sql`
   - Click "Go"
6. **Update config** in `config/db_config.php`:
   ```php
   define('DB_USER', 'root');
   define('DB_PASS', '');  // Leave empty for XAMPP default
   ```
7. **Access**: http://localhost/supershop/index.html

## Quick Test

After setup, test the API:
- Open: http://localhost/supershop/api/products.php
- Should see JSON response with products

---

**Need help?** Check the main README.md for more details.
