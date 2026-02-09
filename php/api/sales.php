<?php
/**
 * Sales API
 * Handles sales transactions and reporting
 */

require_once '../config/db_config.php';

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handleGet($conn);
        break;
    case 'POST':
        handlePost($conn);
        break;
    default:
        sendJSON(['success' => false, 'message' => 'Method not allowed'], 405);
}

function handleGet($conn) {
    if (isset($_GET['id'])) {
        // Get single sale with items
        $id = intval($_GET['id']);
        
        $stmt = $conn->prepare("SELECT * FROM sales WHERE id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($sale = $result->fetch_assoc()) {
            // Get sale items
            $stmt = $conn->prepare("
                SELECT si.*, p.name as product_name 
                FROM sale_items si 
                JOIN products p ON si.product_id = p.id 
                WHERE si.sale_id = ?
            ");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $itemsResult = $stmt->get_result();
            
            $items = [];
            while ($item = $itemsResult->fetch_assoc()) {
                $items[] = $item;
            }
            
            $sale['items'] = $items;
            sendJSON(['success' => true, 'sale' => $sale]);
        } else {
            sendJSON(['success' => false, 'message' => 'Sale not found'], 404);
        }
    } elseif (isset($_GET['report'])) {
        // Get sales report
        handleReport($conn);
    } else {
        // Get all sales
        $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 50;
        
        $stmt = $conn->prepare("
            SELECT s.*, COUNT(si.id) as item_count 
            FROM sales s 
            LEFT JOIN sale_items si ON s.id = si.sale_id 
            GROUP BY s.id 
            ORDER BY s.sale_date DESC 
            LIMIT ?
        ");
        $stmt->bind_param("i", $limit);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $sales = [];
        while ($row = $result->fetch_assoc()) {
            $sales[] = $row;
        }
        
        sendJSON(['success' => true, 'sales' => $sales]);
    }
}

function handleReport($conn) {
    $period = $_GET['period'] ?? 'today'; // today, week, month, year
    
    $dateCondition = "";
    switch ($period) {
        case 'today':
            $dateCondition = "DATE(sale_date) = CURDATE()";
            break;
        case 'week':
            $dateCondition = "YEARWEEK(sale_date) = YEARWEEK(NOW())";
            break;
        case 'month':
            $dateCondition = "YEAR(sale_date) = YEAR(NOW()) AND MONTH(sale_date) = MONTH(NOW())";
            break;
        case 'year':
            $dateCondition = "YEAR(sale_date) = YEAR(NOW())";
            break;
        default:
            $dateCondition = "1=1";
    }
    
    // Overall statistics
    $query = "
        SELECT 
            COUNT(*) as total_sales,
            COALESCE(SUM(total_amount), 0) as total_revenue,
            COALESCE(AVG(total_amount), 0) as average_sale
        FROM sales 
        WHERE $dateCondition
    ";
    $result = $conn->query($query);
    $stats = $result->fetch_assoc();
    
    // Sales by payment method
    $query = "
        SELECT 
            payment_method,
            COUNT(*) as count,
            SUM(total_amount) as total
        FROM sales 
        WHERE $dateCondition
        GROUP BY payment_method
    ";
    $result = $conn->query($query);
    $paymentMethods = [];
    while ($row = $result->fetch_assoc()) {
        $paymentMethods[] = $row;
    }
    
    // Top selling products
    $query = "
        SELECT 
            p.id,
            p.name,
            SUM(si.quantity) as total_quantity,
            SUM(si.subtotal) as total_revenue
        FROM sale_items si
        JOIN products p ON si.product_id = p.id
        JOIN sales s ON si.sale_id = s.id
        WHERE $dateCondition
        GROUP BY p.id, p.name
        ORDER BY total_quantity DESC
        LIMIT 10
    ";
    $result = $conn->query($query);
    $topProducts = [];
    while ($row = $result->fetch_assoc()) {
        $topProducts[] = $row;
    }
    
    sendJSON([
        'success' => true,
        'period' => $period,
        'statistics' => $stats,
        'payment_methods' => $paymentMethods,
        'top_products' => $topProducts
    ]);
}

function handlePost($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['items']) || empty($data['items'])) {
        sendJSON(['success' => false, 'message' => 'Sale items are required'], 400);
    }
    
    if (!isset($data['payment_method'])) {
        sendJSON(['success' => false, 'message' => 'Payment method is required'], 400);
    }
    
    // Start transaction
    $conn->begin_transaction();
    
    try {
        $totalAmount = 0;
        $items = $data['items'];
        
        // Validate all items and calculate total
        foreach ($items as $item) {
            if (!isset($item['product_id']) || !isset($item['quantity'])) {
                throw new Exception('Invalid item data');
            }
            
            $productId = intval($item['product_id']);
            $quantity = intval($item['quantity']);
            
            // Get product details and check stock
            $stmt = $conn->prepare("SELECT price, stock_quantity FROM products WHERE id = ?");
            $stmt->bind_param("i", $productId);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if (!$product = $result->fetch_assoc()) {
                throw new Exception("Product ID $productId not found");
            }
            
            if ($product['stock_quantity'] < $quantity) {
                throw new Exception("Insufficient stock for product ID $productId");
            }
            
            $totalAmount += $product['price'] * $quantity;
        }
        
        // Create sale record
        $stmt = $conn->prepare("
            INSERT INTO sales (total_amount, payment_method, customer_name, notes) 
            VALUES (?, ?, ?, ?)
        ");
        
        $paymentMethod = $data['payment_method'];
        $customerName = $data['customer_name'] ?? null;
        $notes = $data['notes'] ?? null;
        
        $stmt->bind_param("dsss", $totalAmount, $paymentMethod, $customerName, $notes);
        $stmt->execute();
        $saleId = $conn->insert_id;
        
        // Insert sale items and update inventory
        $stmt = $conn->prepare("
            INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal) 
            VALUES (?, ?, ?, ?, ?)
        ");
        
        $updateStockStmt = $conn->prepare("
            UPDATE products 
            SET stock_quantity = stock_quantity - ? 
            WHERE id = ?
        ");
        
        foreach ($items as $item) {
            $productId = intval($item['product_id']);
            $quantity = intval($item['quantity']);
            
            // Get current price
            $priceStmt = $conn->prepare("SELECT price FROM products WHERE id = ?");
            $priceStmt->bind_param("i", $productId);
            $priceStmt->execute();
            $priceResult = $priceStmt->get_result();
            $priceRow = $priceResult->fetch_assoc();
            $unitPrice = $priceRow['price'];
            $subtotal = $unitPrice * $quantity;
            
            // Insert sale item
            $stmt->bind_param("iiidd", $saleId, $productId, $quantity, $unitPrice, $subtotal);
            $stmt->execute();
            
            // Update stock
            $updateStockStmt->bind_param("ii", $quantity, $productId);
            $updateStockStmt->execute();
        }
        
        // Commit transaction
        $conn->commit();
        
        sendJSON([
            'success' => true,
            'message' => 'Sale completed successfully',
            'sale_id' => $saleId,
            'total_amount' => $totalAmount
        ], 201);
        
    } catch (Exception $e) {
        $conn->rollback();
        sendJSON(['success' => false, 'message' => $e->getMessage()], 400);
    }
}

$conn->close();
?>
