```javascript
const jwt = require('jsonwebtoken');
const config = require('../config');

module.exports = function(req, res, next) {
    // Get token from header
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    // Check if no token
    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }
    
    // Verify token
    try {
        const decoded = jwt.verify(token, config.jwtSecret);
        req.patient = decoded.patient;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};
```