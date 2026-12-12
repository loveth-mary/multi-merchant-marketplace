const bcrypt = require('bcryptjs');

const User = require('../models/user');
const Merchant = require('../models/merchant');
const Product = require('../models/product');
const Order = require('../models/order');
const Category = require('../models/category');


// ======================================
// ADMIN LOGIN
// ======================================

exports.getLogin = (req, res) => {
    if (req.session.user?.role === 'admin') {
        return res.redirect('/admin/dashboard');
    }

    res.render('admin/login', {
        title: 'Administrator Login',
        error: null
    });
};


exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const admin = await User.findOne({
            email: email.toLowerCase().trim(),
            role: 'admin',
            isActive: true
        });

        if (!admin) {
            return res.status(401).render('admin/login', {
                title: 'Administrator Login',
                error: 'Invalid administrator credentials.'
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!passwordMatch) {
            return res.status(401).render('admin/login', {
                title: 'Administrator Login',
                error: 'Invalid administrator credentials.'
            });
        }

        req.session.regenerate((err) => {
            if (err) {
                return res.status(500).send('Unable to start session.');
            }

            req.session.user = {
                _id: admin._id,
                name: admin.name,
                email: admin.email,
                role: 'admin'
            };

            req.session.save(() => {
                res.redirect('/admin/dashboard');
            });
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Administrator login failed.');
    }
};


exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.redirect('/admin/login');
    });
};


// ======================================
// ADMIN DASHBOARD
// ======================================

exports.getDashboard = async (req, res) => {
    try {
        const [
            totalCustomers,
            totalMerchants,
            totalProducts,
            totalOrders,
            activeMerchants,
            inactiveMerchants,
            pendingOrders,
            completedOrders,
            revenue,
            recentUsers,
            recentOrders,
            recentProducts
        ] = await Promise.all([

            User.countDocuments({ role: 'customer' }),

            Merchant.countDocuments(),

            Product.countDocuments(),

            Order.countDocuments(),

            Merchant.countDocuments({ isActive: true }),

            Merchant.countDocuments({ isActive: false }),

            Order.countDocuments({
                orderStatus: 'pending'
            }),

            Order.countDocuments({
                orderStatus: 'delivered'
            }),

            Order.aggregate([
                { $match: { paymentStatus: 'paid' } },
                {
                    $group: {
                        _id: null,
                        total: { $sum: '$totalAmount' }
                    }
                }
            ]),

            User.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .select('name email role createdAt'),

            Order.find()
                .populate('user', 'name email')
                .sort({ createdAt: -1 })
                .limit(5),

            Product.find()
                .populate('merchant', 'storeName')
                .sort({ createdAt: -1 })
                .limit(5)

        ]);

        res.render('admin/dashboard', {
            title: 'Admin Dashboard',
            totalCustomers,
            totalMerchants,
            totalProducts,
            totalOrders,
            activeMerchants,
            inactiveMerchants,
            pendingOrders,
            completedOrders,
            totalRevenue: revenue[0]?.total || 0,
            recentUsers,
            recentOrders,
            recentProducts
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to load dashboard.');
    }
};


// ======================================
// CUSTOMER MANAGEMENT
// ======================================

exports.getCustomers = async (req, res) => {
    try {
        const search = req.query.q || '';

        const customers = await User.find({
            role: 'customer',
            $or: [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ]
        }).sort({ createdAt: -1 });

        res.render('admin/customers', {
            title: 'Manage Customers',
            customers,
            search
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to load customers.');
    }
};


exports.toggleCustomer = async (req, res) => {
    try {
        const customer = await User.findOne({
            _id: req.params.id,
            role: 'customer'
        });

        if (!customer) {
            return res.status(404).send('Customer not found.');
        }

        customer.isActive = !customer.isActive;

        await customer.save();

        res.redirect('/admin/customers');

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to update customer.');
    }
};


exports.deleteCustomer = async (req, res) => {
    try {
        const customer = await User.findOne({
            _id: req.params.id,
            role: 'customer'
        });

        if (!customer) {
            return res.status(404).send('Customer not found.');
        }

        const hasOrders = await Order.exists({
            user: customer._id
        });

        if (hasOrders) {
            return res.status(400).send(
                'This customer has order records. Deactivate the account instead.'
            );
        }

        await User.deleteOne({ _id: customer._id });

        res.redirect('/admin/customers');

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to delete customer.');
    }
};


// ======================================
// MERCHANT MANAGEMENT
// ======================================

exports.getMerchants = async (req, res) => {
    try {
        const merchants = await Merchant.find()
            .populate('owner', 'name email isActive')
            .sort({ createdAt: -1 });

        res.render('admin/merchants', {
            title: 'Manage Merchants',
            merchants
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to load merchants.');
    }
};


exports.toggleMerchant = async (req, res) => {
    try {
        const merchant = await Merchant.findById(req.params.id);

        if (!merchant) {
            return res.status(404).send('Merchant not found.');
        }

        merchant.isActive = !merchant.isActive;

        await merchant.save();

        res.redirect('/admin/merchants');

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to update merchant.');
    }
};


// ======================================
// PRODUCT MANAGEMENT
// ======================================

exports.getProducts = async (req, res) => {
    try {
        const search = req.query.q || '';

        const products = await Product.find({
            name: { $regex: search, $options: 'i' }
        })
            .populate('merchant', 'storeName')
            .sort({ createdAt: -1 });

        res.render('admin/products', {
            title: 'Manage Products',
            products,
            search
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to load products.');
    }
};


exports.toggleProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).send('Product not found.');
        }

        product.isActive = !product.isActive;

        await product.save();

        res.redirect('/admin/products');

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to update product.');
    }
};


exports.deleteProduct = async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);

        res.redirect('/admin/products');

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to delete product.');
    }
};


// ======================================
// ORDER MANAGEMENT
// ======================================

exports.getOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'name email')
            .populate('items.product', 'name')
            .populate('items.merchant', 'storeName')
            .sort({ createdAt: -1 });

        res.render('admin/orders', {
            title: 'Manage Orders',
            orders
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to load orders.');
    }
};


// ======================================
// CATEGORY MANAGEMENT
// ======================================

exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.find()
            .sort({ name: 1 });

        res.render('admin/categories', {
            title: 'Manage Categories',
            categories,
            error: null
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to load categories.');
    }
};


exports.addCategory = async (req, res) => {
    try {
        const name = req.body.name.trim();

        if (!name) {
            return res.redirect('/admin/categories');
        }

        await Category.create({
            name,
            description: req.body.description || ''
        });

        res.redirect('/admin/categories');

    } catch (error) {
        console.error(error);

        res.status(400).send(
            'Category already exists or could not be created.'
        );
    }
};


exports.updateCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).send('Category not found.');
        }

        const oldName = category.name;
        const newName = req.body.name.trim();

        if (!newName) {
            return res.status(400).send('Category name is required.');
        }

        const duplicate = await Category.findOne({
            name: newName,
            _id: { $ne: category._id }
        });

        if (duplicate) {
            return res.status(400).send('That category already exists.');
        }

        category.name = newName;
        category.description = req.body.description || '';

        await category.save();

        // Keep existing products connected to the renamed category.
        await Product.updateMany(
            { category: oldName },
            { $set: { category: newName } }
        );

        res.redirect('/admin/categories');

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to update category.');
    }
};


exports.deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).send('Category not found.');
        }

        const productsUsingCategory = await Product.exists({
            category: category.name
        });

        if (productsUsingCategory) {
            return res.status(400).send(
                'Products still use this category. Reassign those products before deleting it.'
            );
        }

        await Category.deleteOne({ _id: category._id });

        res.redirect('/admin/categories');

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to delete category.');
    }
};


// ======================================
// ADMIN PROFILE AND SETTINGS
// ======================================

exports.getProfile = async (req, res) => {
    try {
        const admin = await User.findById(req.session.user._id)
            .select('-password');

        res.render('admin/profile', {
            title: 'Admin Profile',
            admin,
            error: null,
            success: null
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to load profile.');
    }
};


exports.updateProfile = async (req, res) => {
    try {
        const admin = await User.findOne({
            _id: req.session.user._id,
            role: 'admin'
        });

        if (!admin) {
            return res.status(404).send('Administrator not found.');
        }

        admin.name = req.body.name.trim();

        await admin.save();

        req.session.user.name = admin.name;

        res.redirect('/admin/profile');

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to update profile.');
    }
};


exports.updatePassword = async (req, res) => {
    try {
        const admin = await User.findOne({
            _id: req.session.user._id,
            role: 'admin'
        });

        if (!admin) {
            return res.status(404).send('Administrator not found.');
        }

        const matches = await bcrypt.compare(
            req.body.currentPassword,
            admin.password
        );

        if (!matches) {
            return res.status(400).send('Current password is incorrect.');
        }

        if (req.body.newPassword.length < 6) {
            return res.status(400).send(
                'Your new password must contain at least six characters.'
            );
        }

        if (req.body.newPassword !== req.body.confirmPassword) {
            return res.status(400).send('Passwords do not match.');
        }

        admin.password = await bcrypt.hash(req.body.newPassword, 12);

        await admin.save();

        res.redirect('/admin/profile');

    } catch (error) {
        console.error(error);
        res.status(500).send('Unable to update password.');
    }
};