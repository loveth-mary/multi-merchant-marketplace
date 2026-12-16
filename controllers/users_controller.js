const User = require('../models/user');
const Merchant = require('../models/merchant');
const Product = require('../models/product');
const bcrypt = require('bcryptjs');

const cartHelper = require('../utils/cart');


// Display the Registration Page
exports.getRegisterPage = (req, res) => {

    res.render('users/register', {
        title: 'Create an Account'
    });

};


// Register a New User
exports.registerUser = async (req, res, next) => {

    try {

        const { name, email, password, role, storeName } = req.body;

        if (!['customer', 'merchant'].includes(role)) {
            return res.status(400).send('Invalid account type.');
        }

        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(400).send('Email is already registered.');
        }

        if (role === 'merchant' && !storeName?.trim()) {
            return res.status(400).send('Please provide your store name.');
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({

            name: name.trim(),

            email: email.trim().toLowerCase(),

            password: hashedPassword,

            role

        });


        if (role === 'merchant') {

            await Merchant.create({

                owner: user._id,

                storeName: storeName.trim()

            });

        }


        const guestCart = Array.isArray(req.session.cart)
            ? req.session.cart.map(item => ({
                product: item.product,
                merchant: item.merchant,
                quantity: item.quantity
            }))
            : [];

        const returnTo = req.session.returnTo;

        req.session.regenerate(async (error) => {

            if (error) {
                return next(error);
            }

            try {

                await cartHelper.mergeGuestCart(
                    user._id,
                    guestCart
                );

                req.session.user = {

                    _id: user._id,

                    name: user.name,

                    email: user.email,

                    role: user.role

                };

                req.session.save(error => {

                    if (error) {
                        return next(error);
                    }

                    if (
                        role === 'customer' &&
                        returnTo === '/cart/checkout'
                    ) {
                        return res.redirect(returnTo);
                    }

                    res.redirect('/');

                });

            } catch (error) {

                next(error);

            }

        });

    } catch (error) {

        next(error);

    }

};


// Display the Login Page
exports.getLoginPage = (req, res) => {

    res.render('users/login', {

        title: 'Login to Your Account',

        returnTo: req.session.returnTo || '',

        error: null

    });

};


// Login an Existing User
exports.loginUser = async (req, res, next) => {

    try {

        const email = req.body.email
            ? req.body.email.trim().toLowerCase()
            : '';

        const password = req.body.password || '';

        const user = await User.findOne({

            email,

            isActive: true

        });

        if (!user) {

            return res.status(401).render('users/login', {

                title: 'Login to Your Account',

                returnTo: req.session.returnTo || '',

                error: 'Invalid email or password. If you have forgotten your password, please contact the administrator for assistance.'

            });

        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {

            return res.status(401).render('users/login', {

                title: 'Login to Your Account',

                returnTo: req.session.returnTo || '',

                error: 'Invalid email or password. If you have forgotten your password, please contact the administrator for assistance.'

            });

        }


        const guestCart = Array.isArray(req.session.cart)
            ? req.session.cart.map(item => ({
                product: item.product,
                merchant: item.merchant,
                quantity: item.quantity
            }))
            : [];

        const returnTo = req.session.returnTo;

        req.session.regenerate(async error => {

            if (error) {
                return next(error);
            }

            try {

                await cartHelper.mergeGuestCart(
                    user._id,
                    guestCart
                );

                req.session.user = {

                    _id: user._id,

                    name: user.name,

                    email: user.email,

                    role: user.role

                };

                req.session.save(error => {

                    if (error) {
                        return next(error);
                    }

                    if (
                        user.role === 'customer' &&
                        returnTo === '/cart/checkout'
                    ) {
                        return res.redirect(returnTo);
                    }

                    res.redirect('/');

                });

            } catch (error) {

                next(error);

            }

        });

    } catch (error) {

        next(error);

    }

};


// Logout the Current User
exports.logoutUser = (req, res, next) => {

    req.session.destroy(error => {

        if (error) {
            return next(error);
        }

        res.clearCookie('connect.sid');

        res.redirect('/');

    });

};


// Display the Customer's Wishlist
exports.getWishlist = async (req, res, next) => {

    try {

        const user = await User.findById(
            req.session.user._id
        ).populate('wishlist');

        if (!user) {
            return res.status(404).send('User not found.');
        }

        res.render('users/wishlist', {

            title: 'My Wishlist',

            wishlist: user.wishlist

        });

    } catch (error) {

        next(error);

    }

};


// Add or Remove a Product from the Wishlist
exports.toggleWishlist = async (req, res, next) => {

    try {

        const user = await User.findById(
            req.session.user._id
        );

        if (!user) {
            return res.status(404).send('User not found.');
        }

        const product = await Product.findOne({

            _id: req.params.productId,

            isActive: true

        });

        if (!product) {
            return res.status(404).send('Product not found.');
        }

        const productExists = user.wishlist.some(
            id => id.toString() === product._id.toString()
        );

        if (productExists) {

            user.wishlist.pull(product._id);

        } else {

            user.wishlist.push(product._id);

        }

        await user.save();

        res.redirect(req.get('Referrer') || '/products');

    } catch (error) {

        next(error);

    }

};