const express = require('express');
const router = express.Router();

const merchantsController = require(
    '../controllers/merchants_controller'
);

const accountController = require(
    '../controllers/account_controller'
);

const { requireMerchant } = require('../middleware/auth');

const uploadLogo = require('../middleware/upload-logo');


// Dashboard
router.get(
    '/dashboard',
    requireMerchant,
    merchantsController.getDashboard
);


// Store Management
router.get(
    '/store',
    requireMerchant,
    merchantsController.getStorePage
);

router.post(
    '/store',
    requireMerchant,
    uploadLogo.single('logo'),
    merchantsController.updateStore
);


// Public Store
router.get(
    '/store/:id',
    merchantsController.getPublicStore
);


// Featured Products
router.post(
    '/products/:id/feature',
    requireMerchant,
    merchantsController.toggleFeaturedProduct
);


// Merchant Orders
router.get(
    '/orders',
    requireMerchant,
    merchantsController.getOrders
);

router.post(
    '/orders/:orderId/items/:itemId/status',
    requireMerchant,
    merchantsController.updateOrderItemStatus
);

router.post(
    '/orders/:orderId/items/:itemId/payment',
    requireMerchant,
    merchantsController.confirmOrderItemPayment
);


// Merchant Profile
router.get(
    '/profile',
    requireMerchant,
    accountController.getMerchantProfile
);

router.post(
    '/profile',
    requireMerchant,
    accountController.updateMerchantProfile
);


// Merchant Settings
router.get(
    '/settings',
    requireMerchant,
    accountController.getMerchantSettings
);

router.post(
    '/settings/email',
    requireMerchant,
    accountController.updateEmail
);

router.post(
    '/settings/password',
    requireMerchant,
    accountController.updatePassword
);

router.post(
    '/settings/store-availability',
    requireMerchant,
    accountController.updateStoreAvailability
);


module.exports = router;