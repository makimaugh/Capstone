<?php
/**
 * Audit Logs API
 * Handles audit log retrieval
 */

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    getAuditLogs();
} else {
    sendResponse(false, null, 'Method not allowed', 405);
}

/**
 * Get audit logs
 * Query params: actor_email, action, limit, offset
 */
function getAuditLogs() {
    global $pdo;
    
    try {
        $actor_email = $_GET['actor_email'] ?? null;
        $action = $_GET['action'] ?? null;
        $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 50;
        $offset = isset($_GET['offset']) ? (int)$_GET['offset'] : 0;
        
        $sql = "SELECT * FROM audit_logs WHERE 1=1";
        $params = [];
        
        if ($actor_email) {
            $sql .= " AND actor_email = ?";
            $params[] = $actor_email;
        }
        
        if ($action) {
            $sql .= " AND action = ?";
            $params[] = $action;
        }
        
        $sql .= " ORDER BY created_at DESC LIMIT ? OFFSET ?";
        $params[] = $limit;
        $params[] = $offset;
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $logs = $stmt->fetchAll();
        
        // Format logs
        $formatted_logs = array_map(function($log) {
            return [
                'id' => $log['id'],
                'actor' => $log['actor_email'],
                'action' => $log['action'],
                'recordId' => $log['record_id'],
                'details' => $log['details'],
                'ipAddress' => $log['ip_address'],
                'userAgent' => $log['user_agent'],
                'success' => (bool)$log['success'],
                'timestamp' => $log['created_at']
            ];
        }, $logs);
        
        // Get total count
        $countSql = "SELECT COUNT(*) as total FROM audit_logs WHERE 1=1";
        $countParams = [];
        
        if ($actor_email) {
            $countSql .= " AND actor_email = ?";
            $countParams[] = $actor_email;
        }
        
        if ($action) {
            $countSql .= " AND action = ?";
            $countParams[] = $action;
        }
        
        $countStmt = $pdo->prepare($countSql);
        $countStmt->execute($countParams);
        $total = $countStmt->fetch()['total'];
        
        sendResponse(true, [
            'logs' => $formatted_logs,
            'total' => $total,
            'limit' => $limit,
            'offset' => $offset
        ]);
        
    } catch (PDOException $e) {
        sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}
?>
