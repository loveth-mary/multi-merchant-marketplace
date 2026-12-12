const express = require('express');
const router = express.Router();

const adminController = require('../controllers/admin_controller');

const { requireAdmin } = require('../middleware/auth');


// Authentication
router.get('/login', adminController.getLogin);
router.post('/login', adminController.login);
router.post('/logout', requireAdmin, adminController.logout);


// Dashboard
router.get('/dashboard', requireAdmin, adminController.getDashboard);


// Customers
router.get('/customers', requireAdmin, adminController.getCustomers);

router.post(
    '/customers/:id/toggle',
    requireAdmin,
    adminController.toggleCustomer
);

router.post(
    '/customers/:id/delete',
    requireAdmin,
    adminController.deleteCustomer
);


// Merchants
router.get('/merchants', requireAdmin, adminController.getMerchants);

router.post(
    '/merchants/:id/toggle',
    requireAdmin,
    adminController.toggleMerchant
);


// Products
router.get('/products', requireAdmin, adminController.getProducts);

router.post(
    '/products/:id/toggle',
    requireAdmin,
    adminController.toggleProduct
);

router.post(
    '/products/:id/delete',
    requireAdmin,
    adminController.deleteProduct
);


// Orders
router.get('/orders', requireAdmin, adminController.getOrders);


// Categories
router.get('/categories', requireAdmin, adminController.getCategories);

router.post(
    '/categories/add',
    requireAdmin,
    adminController.addCategory
);

router.post(
    '/categories/:id/edit',
    requireAdmin,
    adminController.updateCategory
);

router.post(
    '/categories/:id/delete',
    requireAdmin,
    adminController.deleteCategory
);


// Profile
router.get('/profile', requireAdmin, adminController.getProfile);

router.post(
    '/profile',
    requireAdmin,
    adminController.updateProfile
);

router.post(
    '/profile/password',
    requireAdmin,
    adminController.updatePassword
);


module.exports = router;