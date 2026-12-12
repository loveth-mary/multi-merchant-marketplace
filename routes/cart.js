const express = require('express');
const router = express.Router();

const cartController = require('../controllers/cart_controller');

const checkoutController = require(
    '../controllers/checkout_controller'
);


// Display shopping basket
router.get('/', cartController.getCart);


// Add product to basket
router.post(
    '/add/:productId',
    cartController.addToCart
);


// Increase or decrease quantity
router.post(
    '/update/:productId',
    cartController.updateQuantity
);


// Remove product from basket
router.post(
    '/remove/:productId',
    cartController.removeFromCart
);


// Display checkout page
router.get(
    '/checkout',
    checkoutController.getCheckout
);


// Submit order
router.post(
    '/checkout',
    checkoutController.placeOrder
);


// Display order confirmation
router.get(
    '/confirmation/:orderId',
    checkoutController.getConfirmation
);


module.exports = router;