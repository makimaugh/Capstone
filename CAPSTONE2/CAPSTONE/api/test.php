<?php
/**
 * API Test Endpoint
 * Simple endpoint to test if API is working
 */

require_once 'config.php';

// Test database connection
try {
    $stmt = $pdo->query("SELECT 1");
    $dbConnected = true;
} catch (PDOException $e) {
    $dbConnected = false;
}

sendResponse(true, [
    'message' => 'API is working',
    'database' => $dbConnected ? 'Connected' : 'Not connected',
    'php_version' => phpversion(),
    'timestamp' => date('Y-m-d H:i:s')
]);
?>
