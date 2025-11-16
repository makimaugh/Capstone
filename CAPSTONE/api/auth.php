<?php
/**
 * Authentication API
 * Handles user login and registration
 */

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'POST':
        $action = $_GET['action'] ?? 'login';
        if ($action === 'login') {
            login();
        } elseif ($action === 'register') {
            register();
        } elseif ($action === 'update_profile') {
            updateProfile();
        } elseif ($action === 'forgot_password') {
            forgotPassword();
        } elseif ($action === 'reset_password') {
            resetPassword();
        } else {
            sendResponse(false, null, 'Invalid action', 400);
        }
        break;
    default:
        sendResponse(false, null, 'Method not allowed', 405);
}

/**
 * User login
 */
function login() {
    global $pdo;
    
    try {
        $input = getJsonInput();
        
        if (!isset($input['email']) || !isset($input['password'])) {
            sendResponse(false, null, 'Email and password are required', 400);
        }
        
        // Get user from database
        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$input['email']]);
        $user = $stmt->fetch();
        
        if (!$user) {
            sendResponse(false, null, 'Invalid credentials', 401);
        }
        
        // Verify password
        if (!password_verify($input['password'], $user['password_hash'])) {
            sendResponse(false, null, 'Invalid credentials', 401);
        }
        
        // Log audit
        logAudit($user['email'], 'USER_LOGIN', null, 'User logged in');
        
        // --- TRANSACTION FIX: Commit ang audit log ---
        $pdo->commit(); 
        
        // --- LOGIN FIX: Ibalik ang ID para sa dashboard ---
        sendResponse(true, [
            'user' => [
                'id' => $user['id'], // <-- Narito ang login fix
                'email' => $user['email'],
                'name' => $user['name'],
                'role' => $user['role']
            ],
            'message' => 'Login successful'
        ]);
        
    } catch (PDOException $e) {
        $pdo->rollBack(); // --- TRANSACTION FIX ---
        sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * User registration
 */
function register() {
    global $pdo;
    
    try {
        $input = getJsonInput();
        
        // Validate required fields
        $required = ['email', 'password', 'name', 'role'];
        foreach ($required as $field) {
            if (!isset($input[$field]) || empty($input[$field])) {
                sendResponse(false, null, "Missing required field: $field", 400);
            }
        }
        
        // Validate role
        if (!in_array($input['role'], ['patient', 'doctor', 'staff'])) {
            sendResponse(false, null, 'Invalid role', 400);
        }
        
        // Hash password
        $password_hash = password_hash($input['password'], PASSWORD_DEFAULT);
        
        // Insert user
        $stmt = $pdo->prepare("
            INSERT INTO users (email, password_hash, name, role)
            VALUES (?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $input['email'],
            $password_hash,
            $input['name'],
            $input['role']
        ]);
        
        $userId = $pdo->lastInsertId();
        
        // Log audit
        logAudit($input['email'], 'USER_REGISTERED', null, 'New user registered');
        
        // ===================================================================
        // --- KRITIKAL NA AYOS: Ito ang "save" command ---
        // Ito ang nagsasabi sa database na i-save nang permanente ang user
        // at huwag itong i-rollback.
        $pdo->commit(); 
        // ===================================================================
        
        sendResponse(true, [
            'user' => [
                'id' => $userId,
                'email' => $input['email'],
                'name' => $input['name'],
                'role' => $input['role']
            ],
            'message' => 'Registration successful'
        ], null, 201);
        
    } catch (PDOException $e) {
        $pdo->rollBack(); // --- TRANSACTION FIX ---
        if ($e->getCode() == 23000) {
            sendResponse(false, null, 'Email already exists', 409);
        } else {
            sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
        }
    }
}

/**
 * Update user profile
 */
function updateProfile() {
    global $pdo;
    
    try {
        $input = getJsonInput();
        
        if (!isset($input['email'])) {
            sendResponse(false, null, 'Email is required', 400);
        }
        
        // Build update query dynamically based on provided fields
        $updates = [];
        $params = [];
        
        if (isset($input['name'])) {
            $updates[] = "name = ?";
            $params[] = $input['name'];
        }
        
        if (isset($input['phone'])) {
            $updates[] = "phone = ?";
            $params[] = $input['phone'];
        }
        
        if (isset($input['department'])) {
            $updates[] = "department = ?";
            $params[] = $input['department'];
        }
        
        if (isset($input['designation'])) {
            $updates[] = "designation = ?";
            $params[] = $input['designation'];
        }
        
        if (isset($input['hospital'])) {
            $updates[] = "hospital = ?";
            $params[] = $input['hospital'];
        }
        
        if (isset($input['specialty'])) {
            $updates[] = "specialty = ?";
            $params[] = $input['specialty'];
        }
        
        if (empty($updates)) {
            sendResponse(false, null, 'No fields to update', 400);
        }
        
        // Add email to params for WHERE clause
        $params[] = $input['email'];
        
        $sql = "UPDATE users SET " . implode(', ', $updates) . " WHERE email = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        
        if ($stmt->rowCount() === 0) {
            sendResponse(false, null, 'User not found or no changes made', 404);
        }
        
        // Log audit
        logAudit($input['email'], 'PROFILE_UPDATED', null, 'User profile updated');
        
        // --- TRANSACTION FIX: Commit ang profile update at audit log ---
        $pdo->commit();
        
        sendResponse(true, [
            'message' => 'Profile updated successfully'
        ]);
        
    } catch (PDOException $e) {
        $pdo->rollBack(); // --- TRANSACTION FIX ---
        sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Forgot password - generate reset token
 */
function forgotPassword() {
    global $pdo;
    
    try {
        $input = getJsonInput();
        
        if (!isset($input['email'])) {
            sendResponse(false, null, 'Email is required', 400);
        }
        
        // Check if user exists
        $stmt = $pdo->prepare("SELECT id, email, name FROM users WHERE email = ?");
        $stmt->execute([$input['email']]);
        $user = $stmt->fetch();
        
        if (!$user) {
            // Don't reveal if email exists or not (security)
            $pdo->commit(); // No write, but still need to close transaction
            sendResponse(true, [
                'message' => 'If the email exists, a reset code has been sent'
            ]);
            return;
        }
        
        // Generate 6-digit verification code
        $resetCode = str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);
        $resetToken = bin2hex(random_bytes(32));
        $expiresAt = date('Y-m-d H:i:s', strtotime('+1 hour'));
        
        // Store reset token in database
        $stmt = $pdo->prepare("
            INSERT INTO password_resets (user_id, email, reset_token, reset_code, expires_at)
            VALUES (?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE 
                reset_token = VALUES(reset_token),
                reset_code = VALUES(reset_code),
                expires_at = VALUES(expires_at),
                used = 0
        ");
        
        $stmt->execute([
            $user['id'],
            $user['email'],
            $resetToken,
            $resetCode,
            $expiresAt
        ]);
        
        // --- TRANSACTION FIX: Commit ang password reset token ---
        $pdo->commit();
        
        // In production, send email with reset code
        // For now, return the code (DEMO ONLY - remove in production)
        sendResponse(true, [
            'message' => 'Reset code generated',
            'resetCode' => $resetCode, // DEMO ONLY - remove in production
            'resetToken' => $resetToken
        ]);
        
    } catch (PDOException $e) {
        $pdo->rollBack(); // --- TRANSACTION FIX ---
        sendResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Reset password with verification code
 */
function resetPassword() {
    global $pdo;
    
    try {
        $input = getJsonInput();
        
        if (!isset($input['email']) || !isset($input['resetCode']) || !isset($input['newPassword'])) {
            sendResponse(false, null, 'Email, reset code, and new password are required', 400);
        }
        
        // Verify reset code
        $stmt = $pdo->prepare("
            SELECT * FROM password_resets 
            WHERE email = ? AND reset_code = ? AND used = 0 AND expires_at > NOW()
            ORDER BY created_at DESC LIMIT 1
        ");
        
        $stmt->execute([$input['email'], $input['resetCode']]);
        $reset = $stmt->fetch();
        
        if (!$reset) {
            sendResponse(false, null, 'Invalid or expired reset code', 400);
        }
        
        // Hash new password
        $newPasswordHash = password_hash($input['newPassword'], PASSWORD_DEFAULT);
        
        // Update password
        $stmt = $pdo->prepare("UPDATE users SET password_hash = ? WHERE email = ?");
        $stmt->execute([$newPasswordHash, $input['email']]);
        
        // Mark reset token as used
        $stmt = $pdo->prepare("UPDATE password_resets SET used = 1 WHERE id = ?");
        $stmt->execute([$reset['id']]);
        
        // Log audit
        logAudit($input['email'], 'PASSWORD_RESET', null, 'Password reset successfully');
        
        // --- TRANSACTION FIX: Commit ang bagong password, token update, at audit log ---
        $pdo->commit();
        
        sendResponse(true, [
            'message' => 'Password reset successfully'
        ]);
        
    } catch (PDOException $e) {
        $pdo->rollBack(); // --- TRANSACTION FIX ---
        sendResponse(false, null, 'Database error: '. $e->getMessage(), 500);
    }
}

/**
 * Log audit entry
 */
function logAudit($actor, $action, $recordId, $details) {
    global $pdo;
    
    // Note: This function runs *inside* another function's transaction.
    // We don't commit here. We commit in the main function.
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
        // Re-throw the exception so the main function can roll back
        throw $e; 
    }
}
?>