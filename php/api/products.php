<?php
/**
 * Products API
 * Handles CRUD operations for products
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
    case 'PUT':
        handlePut($conn);
        break;
    case 'DELETE':
        handleDelete($conn);
        break;
    default:
        sendJSON(['success' => false, 'message' => 'Method not allowed'], 405);
}

function handleGet($conn) {
    if (isset($_GET['id'])) {
        // Get single product
        $id = intval($_GET['id']);
        $stmt = $conn->prepare("
            SELECT p.*, c.name as category_name 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id 
            WHERE p.id = ?
        ");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($product = $result->fetch_assoc()) {
            sendJSON(['success' => true, 'product' => $product]);
        } else {
            sendJSON(['success' => false, 'message' => 'Product not found'], 404);
        }
    } else {
        // Get all products with optional category filter
        $categoryId = isset($_GET['category']) ? intval($_GET['category']) : null;
        $search = isset($_GET['search']) ? $_GET['search'] : null;
        
        $query = "
            SELECT p.*, c.name as category_name 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id 
            WHERE 1=1
        ";
        
        $params = [];
        $types = "";
        
        if ($categoryId) {
            $query .= " AND p.category_id = ?";
            $params[] = $categoryId;
            $types .= "i";
        }
        
        if ($search) {
            $query .= " AND (p.name LIKE ? OR p.description LIKE ?)";
            $searchParam = "%$search%";
            $params[] = $searchParam;
            $params[] = $searchParam;
            $types .= "ss";
        }
        
        $query .= " ORDER BY p.name ASC";
        
        if ($types) {
            $stmt = $conn->prepare($query);
            $stmt->bind_param($types, ...$params);
            $stmt->execute();
            $result = $stmt->get_result();
        } else {
            $result = $conn->query($query);
        }
        
        $products = [];
        while ($row = $result->fetch_assoc()) {
            $products[] = $row;
        }
        
        sendJSON(['success' => true, 'products' => $products]);
    }
}

function handlePost($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['name']) || !isset($data['price'])) {
        sendJSON(['success' => false, 'message' => 'Name and price are required'], 400);
    }
    
    $stmt = $conn->prepare("
        INSERT INTO products (name, description, price, category_id, stock_quantity, image_url, barcode) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ");
    
    $name = $data['name'];
    $description = $data['description'] ?? '';
    $price = floatval($data['price']);
    $categoryId = isset($data['category_id']) ? intval($data['category_id']) : null;
    $stockQuantity = isset($data['stock_quantity']) ? intval($data['stock_quantity']) : 0;
    $imageUrl = $data['image_url'] ?? '';
    $barcode = $data['barcode'] ?? '';
    
    $stmt->bind_param("ssdiiis", $name, $description, $price, $categoryId, $stockQuantity, $imageUrl, $barcode);
    
    if ($stmt->execute()) {
        sendJSON([
            'success' => true, 
            'message' => 'Product created successfully',
            'id' => $conn->insert_id
        ], 201);
    } else {
        sendJSON(['success' => false, 'message' => 'Failed to create product'], 500);
    }
}

function handlePut($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['id'])) {
        sendJSON(['success' => false, 'message' => 'Product ID is required'], 400);
    }
    
    $id = intval($data['id']);
    
    // Build dynamic update query
    $fields = [];
    $params = [];
    $types = "";
    
    if (isset($data['name'])) {
        $fields[] = "name = ?";
        $params[] = $data['name'];
        $types .= "s";
    }
    if (isset($data['description'])) {
        $fields[] = "description = ?";
        $params[] = $data['description'];
        $types .= "s";
    }
    if (isset($data['price'])) {
        $fields[] = "price = ?";
        $params[] = floatval($data['price']);
        $types .= "d";
    }
    if (isset($data['category_id'])) {
        $fields[] = "category_id = ?";
        $params[] = intval($data['category_id']);
        $types .= "i";
    }
    if (isset($data['stock_quantity'])) {
        $fields[] = "stock_quantity = ?";
        $params[] = intval($data['stock_quantity']);
        $types .= "i";
    }
    if (isset($data['image_url'])) {
        $fields[] = "image_url = ?";
        $params[] = $data['image_url'];
        $types .= "s";
    }
    if (isset($data['barcode'])) {
        $fields[] = "barcode = ?";
        $params[] = $data['barcode'];
        $types .= "s";
    }
    
    if (empty($fields)) {
        sendJSON(['success' => false, 'message' => 'No fields to update'], 400);
    }
    
    $query = "UPDATE products SET " . implode(", ", $fields) . " WHERE id = ?";
    $params[] = $id;
    $types .= "i";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param($types, ...$params);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendJSON(['success' => true, 'message' => 'Product updated successfully']);
        } else {
            sendJSON(['success' => false, 'message' => 'Product not found or no changes made'], 404);
        }
    } else {
        sendJSON(['success' => false, 'message' => 'Failed to update product'], 500);
    }
}

function handleDelete($conn) {
    if (!isset($_GET['id'])) {
        sendJSON(['success' => false, 'message' => 'Product ID is required'], 400);
    }
    
    $id = intval($_GET['id']);
    
    $stmt = $conn->prepare("DELETE FROM products WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendJSON(['success' => true, 'message' => 'Product deleted successfully']);
        } else {
            sendJSON(['success' => false, 'message' => 'Product not found'], 404);
        }
    } else {
        sendJSON(['success' => false, 'message' => 'Failed to delete product'], 500);
    }
}

$conn->close();
?>
