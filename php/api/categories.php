<?php
/**
 * Categories API
 * Handles category operations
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
        // Get single category
        $id = intval($_GET['id']);
        $stmt = $conn->prepare("SELECT * FROM categories WHERE id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($category = $result->fetch_assoc()) {
            sendJSON(['success' => true, 'category' => $category]);
        } else {
            sendJSON(['success' => false, 'message' => 'Category not found'], 404);
        }
    } else {
        // Get all categories with product count
        $query = "
            SELECT c.*, COUNT(p.id) as product_count 
            FROM categories c 
            LEFT JOIN products p ON c.id = p.category_id 
            GROUP BY c.id 
            ORDER BY c.name ASC
        ";
        
        $result = $conn->query($query);
        $categories = [];
        
        while ($row = $result->fetch_assoc()) {
            $categories[] = $row;
        }
        
        sendJSON(['success' => true, 'categories' => $categories]);
    }
}

function handlePost($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['name'])) {
        sendJSON(['success' => false, 'message' => 'Category name is required'], 400);
    }
    
    $stmt = $conn->prepare("INSERT INTO categories (name, description) VALUES (?, ?)");
    
    $name = $data['name'];
    $description = $data['description'] ?? '';
    
    $stmt->bind_param("ss", $name, $description);
    
    if ($stmt->execute()) {
        sendJSON([
            'success' => true, 
            'message' => 'Category created successfully',
            'id' => $conn->insert_id
        ], 201);
    } else {
        sendJSON(['success' => false, 'message' => 'Failed to create category'], 500);
    }
}

$conn->close();
?>
