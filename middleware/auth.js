// Check whether a user is logged in
exports.requireLogin = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/users/login');
    }

    next();
};

// Check whether a user is logged in
exports.requireLogin = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/users/login');
    }

    next();
};


// Check whether the logged-in user is a merchant
exports.requireMerchant = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/users/login');
    }

    if (req.session.user.role !== 'merchant') {
        return res.status(403).send('Access denied. Merchants only.');
    }

    next();
};


// Check whether the logged-in user is a customer
exports.requireCustomer = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/users/login');
    }

    if (req.session.user.role !== 'customer') {
        return res.status(403).send('Access denied. Customers only.');
    }

    next();
};


// Check whether the logged-in user is an administrator
exports.requireAdmin = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/admin/login');
    }

    if (req.session.user.role !== 'admin') {
        return res.status(403).send('Access denied. Administrators only.');
    }

    next();
};