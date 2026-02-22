/**
 * Role-based authorization middleware
 * @param  {...string} roles - Allowed roles (e.g. 'admin', 'ngo', 'donor')
 * @returns Express middleware function
 */
const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Role '${req.user?.role || 'none'}' is not authorized to access this resource`,
            });
        }
        next();
    };
};

module.exports = { authorizeRoles };
