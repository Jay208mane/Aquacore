import { signAdminToken, verifyAdminCredentials } from '../middleware/adminAuth.js';

/**
 * POST /api/admin/login
 * Authenticates admin credentials from server/.env (ADMIN_USER / ADMIN_PASS).
 */
export function loginAdmin(req, res) {
  const { username = '', password = '' } = req.body || {};

  if (!verifyAdminCredentials(String(username).trim(), String(password))) {
    return res.status(401).json({
      error: 'Invalid admin username or password.',
    });
  }

  const cleanUser = String(username).trim();
  const token = signAdminToken(cleanUser);

  return res.json({
    message: 'Signed in successfully.',
    token,
    user: cleanUser,
  });
}

/**
 * GET /api/admin/verify
 * Confirms an existing Bearer token is still valid.
 */
export function verifyAdminSession(req, res) {
  return res.json({
    authenticated: true,
    user: req.adminUser,
  });
}
