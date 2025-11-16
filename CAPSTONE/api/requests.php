<?php
/**
 * Access Requests API
 * Handles access request operations
 */

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        getRequests();
        break;
    case 'POST':
        createRequest();
        break;
    case 'PUT':
        updateRequest();
        break;
    case 'DELETE':
        deleteRequest();
        break;
    default:
        sendResponse(false, null, 'Method not allowed', 405);
}

/**
 * Get access requests
 * Query params: patient_email, requester_email, status
 */
function getRequests() {
    global $pdo;
    
    try {
        $patient_email = $_GET['patient_email'] ?? null;
        $requester_email = $_GET['requester_email'] ?? null;
        $status = $_GET['status'] ?? null;
        
        $sql = "SELECT * FROM access_requests WHERE 1=1";
        $params = [];
        
        if ($patient_email) {
            $sql .= " AND patient_email = ?";
            $params[] = $patient_email;
        }
        
        if ($requester_email) {
            $sql .= " AND requester_email = ?";
            $params[] = $requester_email;
        }
        
        if ($status) {
            $sql .= " AND status = ?";
            $params[] = $status;
        }
        
        $sql .= " ORDER BY created_at DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $requests = $stmt->fetchAll();
        
        // Format requests
        $formatted_requests = array_map(function($request) {
            return [
                'id' => $request['request_id'],
                'requester' => $request['requester_email'],
                'requesterName' => $request['requester_name'],
                'requesterRole' => $request['requester_role'],
                'patient' => $request['patient_email'],
                'reason' => $request['reason'],
                'duration' => $request['duration'],
                'status' => $request['status'],
                'timestamp' => $request['created_at'],
                'requestDate' => $request['created_at']
            ];
        }, $requests);
        
        sendResponse(true, $formatted_requests);
        
    } catch (PDOException $e) {
        sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Create new access request
 */
function createRequest() {
    global $pdo;
    
    try {
        $input = getJsonInput();
        
        // Validate required fields
        $required = ['requester', 'requesterRole', 'patient', 'reason'];
        foreach ($required as $field) {
            if (!isset($input[$field]) || empty($input[$field])) {
                sendResponse(false, null, "Missing required field: $field", 400);
            }
        }
        
        // Generate request ID
        $requestId = 'REQ_' . time() . '_' . substr(md5($input['requester'] . $input['patient']), 0, 8);
        
        // Insert request
        $stmt = $pdo->prepare("
            INSERT INTO access_requests (
                request_id, requester_email, requester_name, requester_role,
                patient_email, reason, duration, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
        ");
        
        $stmt->execute([
            $requestId,
            $input['requester'],
            $input['requesterName'] ?? $input['requester'],
            $input['requesterRole'],
            $input['patient'],
            $input['reason'],
            $input['duration'] ?? 30
        ]);
        
        // Log audit
        logAudit($input['requester'], 'ACCESS_REQUESTED', $requestId, 
                 "Requested access to " . $input['patient']);
        
        sendResponse(true, [
            'requestId' => $requestId,
            'message' => 'Access request created successfully'
        ], null, 201);
        
    } catch (PDOException $e) {
        sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Update access request (approve/deny)
 */
function updateRequest() {
    global $pdo;
    
    try {
        $input = getJsonInput();
        
        if (!isset($input['requestId']) || !isset($input['status'])) {
            sendResponse(false, null, 'Request ID and status are required', 400);
        }
        
        if (!in_array($input['status'], ['approved', 'denied'])) {
            sendResponse(false, null, 'Invalid status', 400);
        }
        
        // Update request
        $stmt = $pdo->prepare("
            UPDATE access_requests 
            SET status = ?, updated_at = CURRENT_TIMESTAMP 
            WHERE request_id = ?
        ");
        
        $stmt->execute([$input['status'], $input['requestId']]);
        
        if ($stmt->rowCount() === 0) {
            sendResponse(false, null, 'Request not found', 404);
        }
        
        // If approved, create permission
        if ($input['status'] === 'approved') {
            // Get request details
            $stmt = $pdo->prepare("SELECT * FROM access_requests WHERE request_id = ?");
            $stmt->execute([$input['requestId']]);
            $request = $stmt->fetch();
            
            if ($request) {
                // Create permission
                $stmt = $pdo->prepare("
                    INSERT INTO permissions (
                        patient_email, user_email, user_role, expiry_date, status
                    ) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL ? DAY), 'active')
                    ON DUPLICATE KEY UPDATE 
                        status = 'active',
                        expiry_date = DATE_ADD(NOW(), INTERVAL ? DAY)
                ");
                
                $duration = $request['duration'] ?? 30;
                $stmt->execute([
                    $request['patient_email'],
                    $request['requester_email'],
                    $request['requester_role'],
                    $duration,
                    $duration
                ]);
                
                // Log audit
                logAudit($request['patient_email'], 'ACCESS_GRANTED', $input['requestId'],
                         "Granted access to " . $request['requester_email']);
            }
        }
        
        sendResponse(true, [
            'requestId' => $input['requestId'],
            'status' => $input['status'],
            'message' => 'Request updated successfully'
        ]);
        
    } catch (PDOException $e) {
        sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Delete access request
 */
function deleteRequest() {
    global $pdo;
    
    try {
        $input = getJsonInput();
        
        if (!isset($input['requestId'])) {
            sendResponse(false, null, 'Request ID is required', 400);
        }
        
        $stmt = $pdo->prepare("DELETE FROM access_requests WHERE request_id = ?");
        $stmt->execute([$input['requestId']]);
        
        if ($stmt->rowCount() === 0) {
            sendResponse(false, null, 'Request not found', 404);
        }
        
        sendResponse(true, ['message' => 'Request deleted successfully']);
        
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
