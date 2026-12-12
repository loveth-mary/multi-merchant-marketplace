const User = require('../models/user');
const Merchant = require('../models/merchant');
const bcrypt = require('bcryptjs');


// ==========================================
// CUSTOMER PROFILE
// ==========================================

// Display Customer Profile
exports.getCustomerProfile = async (req, res, next) => {

    try {

        const user = await User.findById(
            req.session.user._id
        );

        if (!user) {
            return res.status(404).send('User not found.');
        }

        res.render('users/profile', {
            title: 'My Profile',
            profile: user
        });

    } catch (error) {

        next(error);

    }

};


// Update Customer Profile
exports.updateCustomerProfile = async (req, res, next) => {

    try {

        const user = await User.findById(
            req.session.user._id
        );

        if (!user) {
            return res.status(404).send('User not found.');
        }

        const {
            name,
            phone,
            address,
            city,
            state,
            country
        } = req.body;


        if (!name?.trim()) {
            return res.status(400).send(
                'Your name is required.'
            );
        }


        user.name = name.trim();

        user.phone = phone?.trim() || '';

        user.address = address?.trim() || '';

        user.city = city?.trim() || '';

        user.state = state?.trim() || '';

        user.country = country?.trim() || 'Nigeria';


        await user.save();


        // Update the active session
        req.session.user.name = user.name;

        req.session.save(error => {

            if (error) {
                return next(error);
            }

            res.redirect('/users/profile');

        });

    } catch (error) {

        next(error);

    }

};


// ==========================================
// MERCHANT PROFILE
// ==========================================

// Display Merchant Profile
exports.getMerchantProfile = async (req, res, next) => {

    try {

        const user = await User.findById(
            req.session.user._id
        );

        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!user || !merchant) {
            return res.status(404).send(
                'Merchant profile not found.'
            );
        }

        res.render('merchants/profile', {
            title: 'My Profile',
            user,
            merchant
        });

    } catch (error) {

        next(error);

    }

};


// Update Merchant Profile
exports.updateMerchantProfile = async (req, res, next) => {

    try {

        const user = await User.findById(
            req.session.user._id
        );

        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!user || !merchant) {
            return res.status(404).send(
                'Merchant profile not found.'
            );
        }


        const { name, phone } = req.body;


        if (!name?.trim()) {
            return res.status(400).send(
                'Your name is required.'
            );
        }


        user.name = name.trim();

        merchant.phone = phone?.trim() || '';

        merchant.contactEmail = user.email;


        await user.save();

        await merchant.save();


        req.session.user.name = user.name;

        req.session.save(error => {

            if (error) {
                return next(error);
            }

            res.redirect('/merchant/profile');

        });

    } catch (error) {

        next(error);

    }

};


// ==========================================
// ACCOUNT SETTINGS
// ==========================================

// Display Customer Settings
exports.getCustomerSettings = async (req, res, next) => {
    try {
        const user = await User.findById(req.session.user._id);

        if (!user) {
            return res.status(404).send('Customer account not found.');
        }

        res.render('users/settings', {
            title: 'Account Settings',
            user: user,
            cartCount: await require('../utils/cart').getCartCount(req)
        });

    } catch (error) {
        console.error('Error loading customer settings:', error);
        next(error);
    }
};


// Display Merchant Settings
exports.getMerchantSettings = async (req, res, next) => {

    try {

        const user = await User.findById(
            req.session.user._id
        );

        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!user || !merchant) {
            return res.status(404).send(
                'Merchant account not found.'
            );
        }

        res.render('merchants/settings', {
            title: 'Account Settings',
            user,
            merchant
        });

    } catch (error) {

        next(error);

    }

};


// ==========================================
// CHANGE EMAIL ADDRESS
// ==========================================

exports.updateEmail = async (req, res, next) => {

    try {

        const { email, currentPassword } = req.body;

        const user = await User.findById(
            req.session.user._id
        );

        if (!user) {
            return res.status(404).send('User not found.');
        }


        if (!email?.trim() || !currentPassword) {
            return res.status(400).send(
                'Please complete all fields.'
            );
        }


        const passwordMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!passwordMatch) {
            return res.status(400).send(
                'Your current password is incorrect.'
            );
        }


        const newEmail = email.trim().toLowerCase();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(newEmail)) {
            return res.status(400).send(
                'Please enter a valid email address.'
            );
        }


        const existingUser = await User.findOne({
            email: newEmail,
            _id: { $ne: user._id }
        });

        if (existingUser) {
            return res.status(400).send(
                'This email address is already registered.'
            );
        }


        user.email = newEmail;

        await user.save();


        // Keep merchant contact email synchronized
        if (user.role === 'merchant') {

            await Merchant.findOneAndUpdate(
                { owner: user._id },
                { contactEmail: newEmail }
            );

        }


        req.session.user.email = newEmail;

        req.session.save(error => {

            if (error) {
                return next(error);
            }

            res.redirect(
                user.role === 'merchant'
                    ? '/merchant/settings'
                    : '/users/settings'
            );

        });

    } catch (error) {

        next(error);

    }

};


// ==========================================
// CHANGE PASSWORD
// ==========================================

exports.updatePassword = async (req, res, next) => {

    try {

        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;


        if (
            !currentPassword ||
            !newPassword ||
            !confirmPassword
        ) {

            return res.status(400).send(
                'Please complete all password fields.'
            );

        }


        if (newPassword.length < 6) {
            return res.status(400).send(
                'Your new password must contain at least six characters.'
            );
        }


        if (newPassword !== confirmPassword) {
            return res.status(400).send(
                'Your new passwords do not match.'
            );
        }


        const user = await User.findById(
            req.session.user._id
        );

        if (!user) {
            return res.status(404).send('User not found.');
        }


        const passwordMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!passwordMatch) {
            return res.status(400).send(
                'Your current password is incorrect.'
            );
        }


        user.password = await bcrypt.hash(
            newPassword,
            12
        );


        await user.save();


        res.redirect(
            user.role === 'merchant'
                ? '/merchant/settings'
                : '/users/settings'
        );

    } catch (error) {

        next(error);

    }

};


// ==========================================
// MERCHANT STORE AVAILABILITY
// ==========================================

exports.updateStoreAvailability = async (req, res, next) => {

    try {

        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!merchant) {
            return res.status(404).send(
                'Merchant profile not found.'
            );
        }


        const { isActive } = req.body;

        if (!['true', 'false'].includes(isActive)) {
            return res.status(400).send(
                'Invalid store availability selection.'
            );
        }


        merchant.isActive = isActive === 'true';

        await merchant.save();


        res.redirect('/merchant/settings');

    } catch (error) {

        next(error);

    }

};