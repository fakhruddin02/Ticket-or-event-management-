<?php
/**
 * Inventory API
 * Handles inventory management operations
 */

require_once '../config/db_config.php';

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handleGet($conn);
        break;
    case 'PUT':
        handlePut($conn);
        break;
    default:
        sendJSON(['success' => false, 'message' => 'Method not allowed'], 405);
}

function handleGet($conn) {
    // Get inventory status
    $lowStockThreshold = isset($_GET['threshold']) ? intval($_GET['threshold']) : 20;
    
    $query = "
        SELECT p.id, p.name, p.stock_quantity, p.price, c.name as category_name,
               CASE 
                   WHEN p.stock_quantity = 0 THEN 'out_of_stock'
                   WHEN p.stock_quantity <= ? THEN 'low_stock'
                   ELSE 'in_stock'
               END as status
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        ORDER BY p.stock_quantity ASC, p.name ASC
    ";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $lowStockThreshold);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $inventory = [];
    while ($row = $result->fetch_assoc()) {
        $inventory[] = $row;
    }
    
    sendJSON(['success' => true, 'inventory' => $inventory]);
}

function handlePut($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['product_id']) || !isset($data['quantity'])) {
        sendJSON(['success' => false, 'message' => 'Product ID and quantity are required'], 400);
    }
    
    $productId = intval($data['product_id']);
    $quantity = intval($data['quantity']);
    $action = $data['action'] ?? 'set'; // 'set', 'add', or 'subtract'
    
    // Get current stock
    $stmt = $conn->prepare("SELECT stock_quantity FROM products WHERE id = ?");
    $stmt->bind_param("i", $productId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if (!$row = $result->fetch_assoc()) {
        sendJSON(['success' => false, 'message' => 'Product not found'], 404);
    }
    
    $currentStock = $row['stock_quantity'];
    $newStock = $currentStock;
    
    switch ($action) {
        case 'add':
            $newStock = $currentStock + $quantity;
            break;
        case 'subtract':
            $newStock = max(0, $currentStock - $quantity);
            break;
        case 'set':
        default:
            $newStock = max(0, $quantity);
            break;
    }
    
    // Update stock
    $stmt = $conn->prepare("UPDATE products SET stock_quantity = ? WHERE id = ?");
    $stmt->bind_param("ii", $newStock, $productId);
    
    if ($stmt->execute()) {
        sendJSON([
            'success' => true, 
            'message' => 'Inventory updated successfully',
            'previous_stock' => $currentStock,
            'new_stock' => $newStock
        ]);
    } else {
        sendJSON(['success' => false, 'message' => 'Failed to update inventory'], 500);
    }
}

$conn->close();
?>
