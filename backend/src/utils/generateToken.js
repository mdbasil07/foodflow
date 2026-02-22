const jwt = require('jsonwebtoken');

/**
 * Generate a signed JWT token
 * @param {string} userId - The user's database ID
 * @param {string} role - The user's role (donor, ngo, admin)
 * @returns {string} Signed JWT token
 */
const generateToken = (userId, role) => {
    const payload = { id: userId, role };

    // Audit log during development
    if (process.env.NODE_ENV === 'development') {
        console.log('[JWT] Generating token with payload:', payload);
    }

    return jwt.sign(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
};

module.exports = generateToken;
