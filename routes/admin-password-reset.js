const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/user');

const router = express.Router();

// Only logged-in administrators can access this page
const requireAdmin = (req, res, next) => {
    if (
        !req.session.user ||
        req.session.user.role !== 'admin'
    ) {
        return res.redirect('/admin/login');
    }

    next();
};

// Display password reset page
router.get('/', requireAdmin, (req, res) => {
    res.render('admin/password-reset', {
        title: 'Reset User Password',
        error: null,
        success: null
    });
});

// Process password reset
router.post('/', requireAdmin, async (req, res, next) => {
    try {
        const email = req.body.email.trim().toLowerCase();
        const newPassword = req.body.newPassword;
        const confirmPassword = req.body.confirmPassword;

        if (!email || !newPassword || !confirmPassword) {
            return res.render('admin/password-reset', {
                title: 'Reset User Password',
                error: 'Please complete all fields.',
                success: null
            });
        }

        if (newPassword.length < 6) {
            return res.render('admin/password-reset', {
                title: 'Reset User Password',
                error: 'Password must contain at least 6 characters.',
                success: null
            });
        }

        if (newPassword !== confirmPassword) {
            return res.render('admin/password-reset', {
                title: 'Reset User Password',
                error: 'The passwords do not match.',
                success: null
            });
        }

        // Find an existing customer or merchant
        const user = await User.findOne({
            email,
            role: { $in: ['customer', 'merchant'] }
        });

        if (!user) {
            return res.render('admin/password-reset', {
                title: 'Reset User Password',
                error: 'No customer or merchant account was found with that email.',
                success: null
            });
        }

        // Hash the new password
        user.password = await bcrypt.hash(newPassword, 12);

        await user.save();

        res.render('admin/password-reset', {
            title: 'Reset User Password',
            error: null,
            success: 'Password successfully changed!'
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;