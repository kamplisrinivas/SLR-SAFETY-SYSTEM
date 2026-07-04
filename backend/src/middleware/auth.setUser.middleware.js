const jwt = require("jsonwebtoken");

const setUserFromToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) return next();

    try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded; // NOW AVAILABLE EVERYWHERE

    } catch (err) {
        req.user = null;
    }

    next();
};

module.exports = setUserFromToken;