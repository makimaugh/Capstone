<?php
/**
 * Medical Records API
 * Handles CRUD operations for medical records
 */

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        getRecords();
        break;
    case 'POST':
        createRecord();
        break;
    case 'PUT':
        updateRecord();
        break;
    case 'DELETE':
        deleteRecord();
        break;
    default:
        sendResponse(false, null, 'Method not allowed', 405);
}

/**
 * Get medical records
 * Query params: owner_email (optional)
 */
function getRecords() {
    global $pdo;
    
    try {
        $owner_email = $_GET['owner_email'] ?? null;
        
        if ($owner_email) {
            // Get records for specific owner
            $stmt = $pdo->prepare("
                SELECT * FROM medical_records 
                WHERE owner_email = ? 
                ORDER BY created_at DESC
            ");
            $stmt->execute([$owner_email]);
        } else {
            // Get all records
            $stmt = $pdo->query("
                SELECT * FROM medical_records 
                ORDER BY created_at DESC
            ");
        }
        
        $records = $stmt->fetchAll();
        
        // Format records
        $formatted_records = array_map(function($record) {
            return [
                'id' => $record['id'],
                'recordId' => $record['record_id'],
                'owner' => $record['owner_email'],
                'ownerName' => $record['owner_name'],
                'title' => $record['title'],
                'fileName' => $record['title'],
                'type' => $record['type'],
                'description' => $record['description'],
                'ipfsHash' => $record['ipfs_hash'],
                'metadataHash' => $record['metadata_hash'],
                'size' => $record['file_size'],
                'encrypted' => true,
                'encryptionAlgorithm' => $record['encryption_algorithm'],
                'txHash' => $record['tx_hash'],
                'timestamp' => $record['created_at'],
                'date' => $record['created_at']
            ];
        }, $records);
        
        sendResponse(true, $formatted_records);
        
    } catch (PDOException $e) {
        sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Create new medical record
 */
function createRecord() {
    global $pdo;
    
    try {
        $input = getJsonInput();
        
        // Validate required fields
        $required = ['recordId', 'owner', 'ownerName', 'title', 'type', 'ipfsHash'];
        foreach ($required as $field) {
            if (!isset($input[$field]) || empty($input[$field])) {
                sendResponse(false, null, "Missing required field: $field", 400);
            }
        }
        
        // Insert record
        $stmt = $pdo->prepare("
            INSERT INTO medical_records (
                record_id, owner_email, owner_name, title, type, description,
                ipfs_hash, metadata_hash, file_size, encryption_algorithm, tx_hash
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $input['recordId'],
            $input['owner'],
            $input['ownerName'],
            $input['title'],
            $input['type'],
            $input['description'] ?? '',
            $input['ipfsHash'],
            $input['metadataHash'] ?? null,
            $input['size'] ?? null,
            $input['encryptionAlgorithm'] ?? 'AES-128-GCM',
            $input['txHash'] ?? null
        ]);
        
        $recordId = $pdo->lastInsertId();
        
        // Log audit
        logAudit($input['owner'], 'RECORD_CREATED', $input['recordId'], 'New record uploaded');
        
        sendResponse(true, [
            'id' => $recordId,
            'recordId' => $input['recordId'],
            'message' => 'Record created successfully'
        ], null, 201);
        
    } catch (PDOException $e) {
        if ($e->getCode() == 23000) {
            sendResponse(false, null, 'Record already exists', 409);
        } else {
            sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
        }
    }
}

/**
 * Update medical record
 */
function updateRecord() {
    global $pdo;
    
    try {
        $input = getJsonInput();
        
        if (!isset($input['recordId'])) {
            sendResponse(false, null, 'Record ID is required', 400);
        }
        
        // Build update query dynamically
        $updates = [];
        $params = [];
        
        $allowed_fields = ['title', 'type', 'description', 'ipfsHash', 'metadataHash', 'txHash'];
        foreach ($allowed_fields as $field) {
            if (isset($input[$field])) {
                $db_field = strtolower(preg_replace('/([a-z])([A-Z])/', '$1_$2', $field));
                $updates[] = "$db_field = ?";
                $params[] = $input[$field];
            }
        }
        
        if (empty($updates)) {
            sendResponse(false, null, 'No fields to update', 400);
        }
        
        $params[] = $input['recordId'];
        
        $sql = "UPDATE medical_records SET " . implode(', ', $updates) . " WHERE record_id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        
        if ($stmt->rowCount() === 0) {
            sendResponse(false, null, 'Record not found', 404);
        }
        
        sendResponse(true, ['message' => 'Record updated successfully']);
        
    } catch (PDOException $e) {
        sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Delete medical record
 */
function deleteRecord() {
    global $pdo;
    
    try {
        $input = getJsonInput();
        
        if (!isset($input['recordId'])) {
            sendResponse(false, null, 'Record ID is required', 400);
        }
        
        $stmt = $pdo->prepare("DELETE FROM medical_records WHERE record_id = ?");
        $stmt->execute([$input['recordId']]);
        
        if ($stmt->rowCount() === 0) {
            sendResponse(false, null, 'Record not found', 404);
        }
        
        sendResponse(true, ['message' => 'Record deleted successfully']);
        
    } catch (PDOException $e) {
        sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Log audit entry
 */
function logAudit($actor, $action, $recordId, $details) {
    global $pdo;
    
    try {
        $stmt = $pdo->prepare("
            INSERT INTO audit_logs (actor_email, action, record_id, details, ip_address, user_agent)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $actor,
            $action,
            $recordId,
            $details,
            $_SERVER['REMOTE_ADDR'] ?? null,
            $_SERVER['HTTP_USER_AGENT'] ?? null
        ]);
    } catch (PDOException $e) {
        // Log error but don't fail the main operation
        error_log('Audit log failed: ' . $e->getMessage());
    }
}
?>
