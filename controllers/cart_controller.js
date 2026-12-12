const Cart = require('../models/cart');
const Product = require('../models/product');
const Merchant = require('../models/merchant');

const cartHelper = require('../utils/cart');


// Display the shopping cart
exports.getCart = async (req, res, next) => {

    try {

        let cartItems = [];

        // Logged-in user's cart
        if (req.session.user) {

            const cart = await Cart.findOne({
                user: req.session.user._id
            }).populate({
                path: 'items.product',
                populate: {
                    path: 'merchant'
                }
            });

            if (cart) {

                cartItems = cart.items.map(item => {

                    const product = item.product;

                    return {
                        product,
                        quantity: item.quantity,
                        subtotal: product
                            ? product.price * item.quantity
                            : 0,
                        available: Boolean(
                            product &&
                            product.isActive &&
                            product.merchant &&
                            product.merchant.isActive &&
                            product.stock >= item.quantity
                        )
                    };

                });

            }

        } else {

            // Visitor's cart
            const guestCart = req.session.cart || [];

            for (const item of guestCart) {

                const product = await Product.findById(
                    item.product
                ).populate('merchant');

                if (!product) {
                    continue;
                }

                cartItems.push({

                    product,

                    quantity: item.quantity,

                    subtotal: product.price * item.quantity,

                    available: Boolean(
                        product.isActive &&
                        product.merchant &&
                        product.merchant.isActive &&
                        product.stock >= item.quantity
                    )

                });

            }

        }


        // Calculate the cart total
        const totalAmount = cartItems.reduce(
            (total, item) => total + item.subtotal,
            0
        );

        const cartCount = await cartHelper.getCartCount(req);

        res.render('cart/index', {
            title: 'My Shopping Basket',
            cartItems,
            totalAmount,
            cartCount
        });

    } catch (error) {

        next(error);

    }

};


// Add a product to the shopping cart
exports.addToCart = async (req, res, next) => {

    try {

        const product = await Product.findOne({
            _id: req.params.productId,
            isActive: true
        }).populate({
            path: 'merchant',
            match: {
                isActive: true
            }
        });

        if (!product || !product.merchant) {
            return res.status(404).send('Product not found.');
        }

        if (product.stock < 1) {
            return res.status(400).send('This product is out of stock.');
        }

        await cartHelper.addToCart(req, product);

        const returnTo = req.body.returnTo;

        if (
            typeof returnTo === 'string' &&
            returnTo.startsWith('/') &&
            !returnTo.startsWith('//')
        ) {
            return res.redirect(returnTo);
        }

        res.redirect('/products');

    } catch (error) {

        next(error);

    }

};


// Increase or decrease product quantity
exports.updateQuantity = async (req, res, next) => {

    try {

        const { action } = req.body;

        if (!['increase', 'decrease'].includes(action)) {
            return res.status(400).send('Invalid quantity action.');
        }

        const product = await Product.findOne({
            _id: req.params.productId,
            isActive: true
        }).populate({
            path: 'merchant',
            match: {
                isActive: true
            }
        });

        if (!product || !product.merchant) {
            return res.redirect('/cart');
        }

        if (req.session.user) {

            const cart = await Cart.findOne({
                user: req.session.user._id
            });

            if (!cart) {
                return res.redirect('/cart');
            }

            const item = cart.items.find(item =>
                item.product.toString() === product._id.toString()
            );

            if (!item) {
                return res.redirect('/cart');
            }

            if (action === 'increase') {

                if (item.quantity < product.stock) {
                    item.quantity += 1;
                }

            } else if (item.quantity > 1) {

                item.quantity -= 1;

            }

            await cart.save();

        } else {

            const guestCart = req.session.cart || [];

            const item = guestCart.find(item =>
                item.product.toString() === product._id.toString()
            );

            if (!item) {
                return res.redirect('/cart');
            }

            if (action === 'increase') {

                if (item.quantity < product.stock) {
                    item.quantity += 1;
                }

            } else if (item.quantity > 1) {

                item.quantity -= 1;

            }

        }

        res.redirect('/cart');

    } catch (error) {

        next(error);

    }

};


// Remove a product from the shopping cart
exports.removeFromCart = async (req, res, next) => {

    try {

        if (req.session.user) {

            const cart = await Cart.findOne({
                user: req.session.user._id
            });

            if (cart) {

                cart.items = cart.items.filter(item =>
                    item.product.toString() !== req.params.productId
                );

                await cart.save();

            }

        } else {

            const guestCart = req.session.cart || [];

            req.session.cart = guestCart.filter(item =>
                item.product.toString() !== req.params.productId
            );

        }

        res.redirect('/cart');

    } catch (error) {

        next(error);

    }

};