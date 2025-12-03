const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
    // Ambil token dari header Authorization: Bearer <token>
    const token = req.header('Authorization')?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Akses ditolak. Silakan login.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Menyimpan data user ke request
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token tidak valid.' });
    }
};