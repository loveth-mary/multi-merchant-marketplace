const Cart = require('../models/cart');
const Product = require('../models/product');
const Merchant = require('../models/merchant');

// Get the visitor's session cart
const getGuestCart = (req) => {
    if (!Array.isArray(req.session.cart)) {
        req.session.cart = [];
    }

    return req.session.cart;
};


// Get the total quantity of products in a cart
const calculateCartCount = (items) => {
    return items.reduce((total, item) => {
        return total + Number(item.quantity || 0);
    }, 0);
};


// Add a product to the cart
exports.addToCart = async (req, product) => {

    const quantity = 1;

    // Logged-in users save their carts in MongoDB
    if (req.session.user) {

        let cart = await Cart.findOne({
            user: req.session.user._id
        });

        if (!cart) {
            cart = new Cart({
                user: req.session.user._id,
                items: []
            });
        }

        const existingItem = cart.items.find(item =>
            item.product.toString() === product._id.toString()
        );

        if (existingItem) {

            existingItem.quantity = Math.min(
                existingItem.quantity + quantity,
                product.stock
            );

        } else {

            cart.items.push({
                product: product._id,
                merchant: product.merchant,
                quantity
            });

        }

        await cart.save();

        return;
    }


    // Visitors save their carts in their sessions
    const guestCart = getGuestCart(req);

    const existingItem = guestCart.find(item =>
        item.product.toString() === product._id.toString()
    );

    if (existingItem) {

        existingItem.quantity = Math.min(
            existingItem.quantity + quantity,
            product.stock
        );

    } else {

        guestCart.push({
            product: product._id.toString(),
            merchant: product.merchant.toString(),
            quantity
        });

    }

};


// Get the current cart count
exports.getCartCount = async (req) => {

    if (req.session.user) {

        const cart = await Cart.findOne({
            user: req.session.user._id
        }).select('items');

        if (!cart) {
            return 0;
        }

        return calculateCartCount(cart.items);
    }

    const guestCart = getGuestCart(req);

    return calculateCartCount(guestCart);

};


// Merge a visitor's cart into their account after login or registration
exports.mergeGuestCart = async (userId, guestItems) => {

    if (!Array.isArray(guestItems) || guestItems.length === 0) {
        return;
    }

    let cart = await Cart.findOne({
        user: userId
    });

    if (!cart) {
        cart = new Cart({
            user: userId,
            items: []
        });
    }

    for (const guestItem of guestItems) {

        const product = await Product.findOne({
            _id: guestItem.product,
            isActive: true
        });

        if (!product || product.stock < 1) {
            continue;
        }

        const merchant = await Merchant.findOne({
            _id: product.merchant,
            isActive: true
        });

        if (!merchant) {
            continue;
        }

        const existingItem = cart.items.find(item =>
            item.product.toString() === product._id.toString()
        );

        if (existingItem) {

            existingItem.quantity = Math.min(
                existingItem.quantity + Number(guestItem.quantity || 1),
                product.stock
            );

        } else {

            cart.items.push({
                product: product._id,
                merchant: merchant._id,
                quantity: Math.min(
                    Number(guestItem.quantity || 1),
                    product.stock
                )
            });

        }

    }

    await cart.save();

};