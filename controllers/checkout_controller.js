const Cart = require('../models/cart');
const Order = require('../models/order');
const Product = require('../models/product');
const Merchant = require('../models/merchant');
const User = require('../models/user');

const cartHelper = require('../utils/cart');


// Get the customer's cart items
async function getCustomerCart(userId) {

    const cart = await Cart.findOne({
        user: userId
    }).populate('items.product');

    if (!cart || cart.items.length === 0) {
        return [];
    }

    return cart.items;
}


// Display Checkout Page
exports.getCheckout = async (req, res, next) => {

    try {

        if (!req.session.user) {

            req.session.returnTo = '/cart/checkout';

            return req.session.save(error => {

                if (error) {
                    return next(error);
                }

                res.redirect('/users/login');

            });

        }


        if (req.session.user.role !== 'customer') {
            return res.status(403).send(
                'Only customer accounts can place orders.'
            );
        }


        const customer = await User.findById(
            req.session.user._id
        );

        if (!customer) {
            return res.status(404).send('Customer not found.');
        }


        const items = await getCustomerCart(
            req.session.user._id
        );

        if (items.length === 0) {
            return res.redirect('/cart');
        }


        let checkoutItems = [];
        let totalAmount = 0;


        for (const item of items) {

            const product = await Product.findById(
                item.product._id
            ).populate('merchant');

            if (!product) {
                continue;
            }

            const subtotal = product.price * item.quantity;

            checkoutItems.push({
                product,
                quantity: item.quantity,
                subtotal
            });

            totalAmount += subtotal;

        }


        if (checkoutItems.length === 0) {
            return res.redirect('/cart');
        }


        const unavailableItems = checkoutItems.some(item => {

            return (
                !item.product.isActive ||
                !item.product.merchant ||
                !item.product.merchant.isActive ||
                item.product.stock < item.quantity
            );

        });


        if (unavailableItems) {

            return res.status(400).send(
                'Some items in your cart are unavailable. Please review your cart before checkout.'
            );

        }


        const cartCount = await cartHelper.getCartCount(req);


        res.render('checkout/index', {

            title: 'Checkout',

            checkoutItems,

            totalAmount,

            cartCount,

            user: customer

        });

    } catch (error) {

        next(error);

    }

};


// Submit Customer Order
exports.placeOrder = async (req, res, next) => {

    const reservedProducts = [];

    try {

        if (!req.session.user) {

            req.session.returnTo = '/cart/checkout';

            return req.session.save(error => {

                if (error) {
                    return next(error);
                }

                res.redirect('/users/login');

            });

        }


        if (req.session.user.role !== 'customer') {
            return res.status(403).send(
                'Only customers can place orders.'
            );
        }


        const {
            fullName,
            email,
            phone,
            address,
            city,
            state,
            country
        } = req.body;


        if (
            !fullName?.trim() ||
            !email?.trim() ||
            !phone?.trim() ||
            !address?.trim() ||
            !city?.trim() ||
            !state?.trim() ||
            !country?.trim()
        ) {

            return res.status(400).send(
                'Please complete all required delivery information.'
            );

        }


        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            return res.status(400).send(
                'Please provide a valid email address.'
            );
        }


        const cart = await Cart.findOne({
            user: req.session.user._id
        });

        if (!cart || cart.items.length === 0) {
            return res.redirect('/cart');
        }


        const orderItems = [];

        let totalAmount = 0;


        for (const item of cart.items) {

            const product = await Product.findOne({
                _id: item.product,
                isActive: true
            }).populate({
                path: 'merchant',
                match: {
                    isActive: true
                }
            });


            if (!product || !product.merchant) {

                return res.status(400).send(
                    'A product in your cart is no longer available. Please review your cart.'
                );

            }


            if (product.stock < item.quantity) {

                return res.status(400).send(
                    `Insufficient stock for ${product.name}. Please update your cart.`
                );

            }


            const subtotal = product.price * item.quantity;

            totalAmount += subtotal;


            orderItems.push({

                product: product._id,

                merchant: product.merchant._id,

                productName: product.name,

                quantity: item.quantity,

                price: product.price,

                itemStatus: 'pending'

            });

        }


        // Reserve product stock
        for (const item of cart.items) {

            const result = await Product.updateOne(

                {
                    _id: item.product,
                    isActive: true,
                    stock: {
                        $gte: item.quantity
                    }
                },

                {
                    $inc: {
                        stock: -item.quantity
                    }
                }

            );


            if (result.modifiedCount !== 1) {

                throw new Error(
                    'Stock changed while placing your order. Please try again.'
                );

            }


            reservedProducts.push({

                product: item.product,

                quantity: item.quantity

            });

        }


        // Create Order
        const order = await Order.create({

            user: req.session.user._id,

            items: orderItems,

            totalAmount,

            shippingAddress: {

                fullName: fullName.trim(),

                email: email.trim().toLowerCase(),

                phone: phone.trim(),

                address: address.trim(),

                city: city.trim(),

                state: state.trim(),

                country: country.trim()

            },

            paymentMethod: 'pay_on_delivery',

            paymentStatus: 'pending',

            orderStatus: 'pending'

        });


        // Clear Cart
        cart.items = [];

        await cart.save();


        res.redirect(
            `/cart/confirmation/${order._id}`
        );

    } catch (error) {

        // Restore reserved stock if ordering fails
        for (const item of reservedProducts) {

            try {

                await Product.updateOne(

                    {
                        _id: item.product
                    },

                    {
                        $inc: {
                            stock: item.quantity
                        }
                    }

                );

            } catch (rollbackError) {

                console.error(
                    'Stock restoration failed:',
                    rollbackError
                );

            }

        }

        next(error);

    }

};


// Display Order Confirmation
exports.getConfirmation = async (req, res, next) => {

    try {

        if (!req.session.user) {
            return res.redirect('/users/login');
        }

        if (req.session.user.role !== 'customer') {
            return res.status(403).send(
                'Access denied.'
            );
        }


        const order = await Order.findOne({

            _id: req.params.orderId,

            user: req.session.user._id

        }).populate('items.product');


        if (!order) {
            return res.status(404).send(
                'Order not found.'
            );
        }


        const cartCount = await cartHelper.getCartCount(req);


        res.render('checkout/confirmation', {

            title: 'Order Confirmed',

            order,

            cartCount

        });

    } catch (error) {

        next(error);

    }

};