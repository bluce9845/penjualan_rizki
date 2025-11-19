<?php
require 'db.php';
header('Content-Type: application/json');

// Ambil action API
$action = $_GET['action'] ?? '';

switch ($action) {
    case 'get_products':
        get_products($conn);
        break;

    case 'get_product':
        get_product($conn);
        break;

    case 'add_product':
        add_product($conn);
        break;

    case 'update_product':
        update_product($conn);
        break;

    case 'delete_product':
        delete_product($conn);
        break;

    default:
        echo json_encode(['error' => 'Aksi tidak valid']);
}

// =======================================================
// GET ALL PRODUCTS
// =======================================================
function get_products($conn)
{
    $sql = "SELECT * FROM products ORDER BY id DESC";
    $result = $conn->query($sql);

    $products = [];

    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $row['id'] = (int) $row['id'];
            $row['price'] = (float) $row['price'];
            $products[] = $row;
        }
    }

    echo json_encode($products);
}

// =======================================================
// GET SINGLE PRODUCT
// =======================================================
function get_product($conn)
{
    $id = intval($_GET['id'] ?? 0);

    if ($id < 1) {
        echo json_encode(['error' => 'ID tidak valid']);
        return;
    }

    $stmt = $conn->prepare("SELECT * FROM products WHERE id=?");
    $stmt->bind_param("i", $id);
    $stmt->execute();

    $data = $stmt->get_result()->fetch_assoc();

    if ($data) {
        $data['id'] = (int) $data['id'];
        $data['price'] = (float) $data['price'];
        echo json_encode($data);
    } else {
        echo json_encode(['error' => 'Produk tidak ditemukan']);
    }
}

// =======================================================
// ADD PRODUCT
// =======================================================
function add_product($conn)
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        echo json_encode(['error' => 'Gunakan POST']);
        return;
    }

    $body = file_get_contents("php://input");
    $data = json_decode($body, true);

    if (!$data || empty($data['title']) || empty($data['price'])) {
        echo json_encode(['error' => 'Data tidak lengkap']);
        return;
    }

    $stmt = $conn->prepare("
        INSERT INTO products (title, price, description, category, image) 
        VALUES (?, ?, ?, ?, ?)
    ");

    $stmt->bind_param(
        "sdsss",
        $data['title'],
        $data['price'],
        $data['description'],
        $data['category'],
        $data['image']
    );

    if ($stmt->execute()) {
        echo json_encode([
            'success' => true,
            'id' => $conn->insert_id
        ]);
    } else {
        echo json_encode(['error' => 'Gagal menambahkan produk']);
    }
}

// =======================================================
// UPDATE PRODUCT
// =======================================================
function update_product($conn)
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        echo json_encode(['error' => 'Gunakan POST']);
        return;
    }

    $data = json_decode(file_get_contents("php://input"), true);

    if (!$data || empty($data['id'])) {
        echo json_encode(['error' => 'ID tidak ditemukan']);
        return;
    }

    $stmt = $conn->prepare("
        UPDATE products SET title=?, price=?, description=?, category=?, image=? 
        WHERE id=?
    ");

    $stmt->bind_param(
        "sdsssi",
        $data['title'],
        $data['price'],
        $data['description'],
        $data['category'],
        $data['image'],
        $data['id']
    );

    if ($stmt->execute()) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['error' => 'Gagal update produk']);
    }
}

// =======================================================
// DELETE PRODUCT
// =======================================================
function delete_product($conn)
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        echo json_encode(['error' => 'Gunakan POST']);
        return;
    }

    $data = json_decode(file_get_contents("php://input"), true);

    if (!$data || empty($data['id'])) {
        echo json_encode(['error' => 'ID tidak ditemukan']);
        return;
    }

    $stmt = $conn->prepare("DELETE FROM products WHERE id=?");
    $stmt->bind_param("i", $data['id']);

    if ($stmt->execute()) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['error' => 'Gagal menghapus produk']);
    }
}

// Tutup koneksi
$conn->close();
?>