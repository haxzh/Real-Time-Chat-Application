const Validators = require('../utils/validators');
const Sanitizer = require('../utils/sanitizer');
const { errorResponse } = require('../utils/errorResponse');

// Input validation middleware
const validateInput = (req, res, next) => {
    try {
        // Sanitize body
        if (req.body) {
            req.sanitizedBody = {};
            Object.keys(req.body).forEach(key => {
                if (typeof req.body[key] === 'string') {
                    req.sanitizedBody[key] = Sanitizer.sanitizeText(req.body[key]);
                } else {
                    req.sanitizedBody[key] = req.body[key];
                }
            });
        }

        // Validate email in body
        if (req.body && req.body.email && !Validators.isValidEmail(req.body.email)) {
            return res.status(400).json(
                errorResponse('Invalid email format', 400, 'INVALID_EMAIL')
            );
        }

        // Validate password in body
        if (req.body && req.body.password && !Validators.isValidPassword(req.body.password)) {
            return res.status(400).json(
                errorResponse(
                    'Password must be at least 6 characters with letters and numbers',
                    400,
                    'INVALID_PASSWORD'
                )
            );
        }

        next();
    } catch (error) {
        return res.status(400).json(
            errorResponse('Input validation failed', 400, 'VALIDATION_ERROR')
        );
    }
};

module.exports = validateInput;
