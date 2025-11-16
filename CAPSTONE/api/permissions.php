<?php
/**
 * Permissions API
 * Handles permission management
 */

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        getPermissions();
        break;
    case 'PUT':
        updatePermission();
        break;
    case 'DELETE':
        deletePermission();
        break;
    default:
        sendResponse(false, null, 'Method not allowed', 405);
}

/**
 * Get permissions
 * Query params: patient_email, user_email
 */
function getPermissions() {
    global $pdo;
    
    try {
        $patient_email = $_GET['patient_email'] ?? null;
        $user_email = $_GET['user_email'] ?? null;
        
        $sql = "SELECT * FROM permissions WHERE 1=1";
        $params = [];
        
        if ($patient_email) {
            $sql .= " AND patient_email = ?";
            $params[] = $patient_email;
        }
        
        if ($user_email) {
            $sql .= " AND user_email = ?";
            $params[] = $user_email;
        }
        
        $sql .= " ORDER BY created_at DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $permissions = $stmt->fetchAll();
        
        // Format permissions
        $formatted_permissions = array_map(function($perm) {
            return [
                'id' => $perm['id'],
                'patient' => $perm['patient_email'],
                'user' => $perm['user_email'],
                'role' => $perm['user_role'],
                'grantedDate' => $perm['granted_date'],
                'expiryDate' => $perm['expiry_date'],
                'status' => $perm['status'],
                'accessCount' => $perm['access_count']
            ];
        }, $permissions);
        
        sendResponse(true, $formatted_permissions);
        
    } catch (PDOException $e) {
        sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Update permission (revoke/activate)
 */
function updatePermission() {
    global $pdo;
    
    try {
        $input = getJsonInput();
        
        if (!isset($input['patientEmail']) || !isset($input['userEmail'])) {
            sendResponse(false, null, 'Patient email and user email are required', 400);
        }
        
        $status = $input['status'] ?? 'revoked';
        
        $stmt = $pdo->prepare("
            UPDATE permissions 
            SET status = ?, updated_at = CURRENT_TIMESTAMP 
            WHERE patient_email = ? AND user_email = ?
        ");
        
        $stmt->execute([$status, $input['patientEmail'], $input['userEmail']]);
        
        if ($stmt->rowCount() === 0) {
            sendResponse(false, null, 'Permission not found', 404);
        }
        
        // Log audit
        logAudit($input['patientEmail'], 'PERMISSION_' . strtoupper($status), 
                 null, "Permission $status for " . $input['userEmail']);
        
        sendResponse(true, ['message' => 'Permission updated successfully']);
        
    } catch (PDOException $e) {
        sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Delete permission
 */
function deletePermission() {
    global $pdo;
    
    try {
        $input = getJsonInput();
        
        if (!isset($input['patientEmail']) || !isset($input['userEmail'])) {
            sendResponse(false, null, 'Patient email and user email are required', 400);
        }
        
        $stmt = $pdo->prepare("
            DELETE FROM permissions 
            WHERE patient_email = ? AND user_email = ?
        ");
        
        $stmt->execute([$input['patientEmail'], $input['userEmail']]);
        
        if ($stmt->rowCount() === 0) {
            sendResponse(false, null, 'Permission not found', 404);
        }
        
        sendResponse(true, ['message' => 'Permission deleted successfully']);
        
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
        error_log('Audit log failed: ' . $e->getMessage());
    }
}
?>
