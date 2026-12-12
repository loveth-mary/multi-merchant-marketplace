const Order = require('../models/order');
const Merchant = require('../models/merchant');
const Product = require('../models/product');


// Display the Merchant Dashboard
exports.getDashboard = async (req, res, next) => {

    try {

        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!merchant) {
            return res.status(404).send('Merchant profile not found.');
        }

        const products = await Product.find({
            merchant: merchant._id
        }).sort({ createdAt: -1 });

        const totalProducts = products.length;

        res.render('merchants/dashboard', {
            title: 'Merchant Dashboard',
            merchant,
            totalProducts,
            products
        });

    } catch (error) {
        next(error);
    }

};


// Display the Merchant Store Profile
exports.getStorePage = async (req, res, next) => {

    try {

        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!merchant) {
            return res.status(404).send('Merchant profile not found.');
        }

        res.render('merchants/store', {
            title: 'My Store',
            merchant
        });

    } catch (error) {
        next(error);
    }

};


// Update Merchant Store Profile
exports.updateStore = async (req, res, next) => {

    try {

        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!merchant) {
            return res.status(404).send('Merchant profile not found.');
        }

        merchant.storeName = req.body.storeName;
        merchant.description = req.body.description;
        merchant.phone = req.body.phone;

        if (req.file) {
            merchant.logo = `/uploads/merchants/${req.file.filename}`;
        }

        await merchant.save();

        res.redirect('/merchant/store');

    } catch (error) {
        next(error);
    }

};


// Feature or Remove Featured Product
exports.toggleFeaturedProduct = async (req, res, next) => {

    try {

        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!merchant) {
            return res.status(404).send('Merchant profile not found.');
        }

        const product = await Product.findOne({
            _id: req.params.id,
            merchant: merchant._id
        });

        if (!product) {
            return res.status(404).send('Product not found.');
        }

        const now = new Date();

        if (
            product.isFeatured &&
            product.featuredUntil &&
            product.featuredUntil > now
        ) {

            product.isFeatured = false;
            product.featuredUntil = null;

            await product.save();

            return res.redirect('/merchant/dashboard');
        }

        if (!merchant.isActive) {
            return res.status(400).send('Your store is not active.');
        }

        if (!product.isActive || product.stock <= 0) {

            return res.status(400).send(
                'Only active products with available stock can be featured.'
            );

        }

        const featuredCount = await Product.countDocuments({

            merchant: merchant._id,

            isFeatured: true,

            featuredUntil: { $gt: now }

        });

        if (featuredCount >= 2) {

            return res.status(400).send(
                'You can feature a maximum of two products at a time.'
            );

        }

        product.isFeatured = true;

        product.featuredUntil = new Date(
            now.getTime() + 7 * 24 * 60 * 60 * 1000
        );

        await product.save();

        res.redirect('/merchant/dashboard');

    } catch (error) {
        next(error);
    }

};


// Display a Public Merchant Store
exports.getPublicStore = async (req, res, next) => {

    try {

        const merchant = await Merchant.findOne({
            _id: req.params.id,
            isActive: true
        });

        if (!merchant) {
            return res.status(404).send('Store not found.');
        }

        const products = await Product.find({
            merchant: merchant._id,
            isActive: true
        }).sort({ createdAt: -1 });

        res.render('merchants/public-store', {
            title: merchant.storeName,
            merchant,
            products
        });

    } catch (error) {
        next(error);
    }

};


// Display Merchant Orders
exports.getOrders = async (req, res, next) => {

    try {

        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!merchant) {
            return res.status(404).send('Merchant profile not found.');
        }

        const orders = await Order.find({
            'items.merchant': merchant._id
        })
        .populate('user', 'name email')
        .sort({ createdAt: -1 });


        const merchantOrders = orders.map(order => {

            const merchantItems = order.items.filter(item =>

                item.merchant.toString() === merchant._id.toString()

            );

            const orderData = order.toObject();

            orderData.items = merchantItems;


            // Calculate the payment status for this merchant's items
            const activeItems = merchantItems.filter(item =>

                item.itemStatus !== 'cancelled'

            );

            if (activeItems.length === 0) {

                orderData.displayPaymentStatus = 'cancelled';

            } else if (
                activeItems.every(item => item.paymentReceived)
            ) {

                orderData.displayPaymentStatus = 'paid';

            } else {

                orderData.displayPaymentStatus = 'pending';

            }

            return orderData;

        });


        res.render('merchants/orders', {

            title: 'Merchant Orders',

            orders: merchantOrders

        });

    } catch (error) {
        next(error);
    }

};


// Update Merchant Order Item Status
exports.updateOrderItemStatus = async (req, res, next) => {

    try {

        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!merchant) {
            return res.status(404).send('Merchant profile not found.');
        }

        const allowedStatuses = [
            'processing',
            'shipped',
            'delivered',
            'cancelled'
        ];

        const { status } = req.body;

        if (!allowedStatuses.includes(status)) {
            return res.status(400).send('Invalid order status.');
        }

        const order = await Order.findOne({

            _id: req.params.orderId,

            'items.merchant': merchant._id

        });

        if (!order) {
            return res.status(404).send('Order not found.');
        }

        const orderItem = order.items.id(req.params.itemId);

        if (
            !orderItem ||
            orderItem.merchant.toString() !== merchant._id.toString()
        ) {

            return res.status(404).send('Order item not found.');

        }

        orderItem.itemStatus = status;


        // Recalculate the overall order status
        const activeItems = order.items.filter(item =>

            item.itemStatus !== 'cancelled'

        );

        if (activeItems.length === 0) {

            order.orderStatus = 'cancelled';

        } else if (
            activeItems.every(item => item.itemStatus === 'delivered')
        ) {

            order.orderStatus = 'delivered';

        } else if (
            activeItems.every(item => item.itemStatus === 'shipped' || item.itemStatus === 'delivered')
        ) {

            order.orderStatus = 'shipped';

        } else if (
            activeItems.some(item => item.itemStatus === 'processing')
        ) {

            order.orderStatus = 'processing';

        } else {

            order.orderStatus = 'pending';

        }


        await order.save();

        res.redirect('/merchant/orders');

    } catch (error) {
        next(error);
    }

};


// Confirm Payment Received for an Individual Product
exports.confirmOrderItemPayment = async (req, res, next) => {

    try {

        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!merchant) {
            return res.status(404).send('Merchant not found.');
        }


        const order = await Order.findOne({
            _id: req.params.orderId,
            'items.merchant': merchant._id
        });

        if (!order) {
            return res.status(404).send('Order not found.');
        }


        const item = order.items.id(req.params.itemId);

        if (
            !item ||
            item.merchant.toString() !== merchant._id.toString()
        ) {
            return res.status(404).send('Order item not found.');
        }


        if (item.itemStatus === 'cancelled') {
            return res.status(400).send(
                'Payment cannot be confirmed for a cancelled item.'
            );
        }


        item.paymentReceived = true;


        // Recalculate payment status across every merchant's items
        const activeItems = order.items.filter(
            orderItem => orderItem.itemStatus !== 'cancelled'
        );


        if (activeItems.length === 0) {

            order.paymentStatus = 'cancelled';

        } else if (
            activeItems.every(orderItem => orderItem.paymentReceived)
        ) {

            order.paymentStatus = 'paid';

        } else {

            order.paymentStatus = 'pending';

        }


        await order.save();

        res.redirect('/merchant/orders');

    } catch (error) {

        next(error);

    }

};