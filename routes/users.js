const express = require('express');
const router = express.Router();

const { requireCustomer } = require('../middleware/auth');

const usersController = require('../controllers/users_controller');

const customerOrdersController = require(
    '../controllers/customer_orders_controller'
);

const accountController = require(
    '../controllers/account_controller'
);


// Registration
router.get('/register', usersController.getRegisterPage);

router.post('/register', usersController.registerUser);


// Login
router.get('/login', usersController.getLoginPage);

router.post('/login', usersController.loginUser);


// Logout
router.post('/logout', usersController.logoutUser);


// Wishlist
router.get(
    '/wishlist',
    requireCustomer,
    usersController.getWishlist
);

router.post(
    '/wishlist/:productId',
    requireCustomer,
    usersController.toggleWishlist
);


// Customer Orders
router.get(
    '/orders',
    requireCustomer,
    customerOrdersController.getOrders
);


// Customer Profile
router.get(
    '/profile',
    requireCustomer,
    accountController.getCustomerProfile
);

router.post(
    '/profile',
    requireCustomer,
    accountController.updateCustomerProfile
);


// Customer Settings
router.get(
    '/settings',
    requireCustomer,
    accountController.getCustomerSettings
);

router.post(
    '/settings/email',
    requireCustomer,
    accountController.updateEmail
);

router.post(
    '/settings/password',
    requireCustomer,
    accountController.updatePassword
);


module.exports = router;