const express = require('express');
const router = express.Router();

const Product = require('../models/product');
const Merchant = require('../models/merchant');

router.get('/', async (req, res, next) => {
    try {

        // Find eligible featured products
        const featuredProducts = await Product.find({
            isFeatured: true,
            featuredUntil: { $gt: new Date() },
            isActive: true,
            stock: { $gt: 0 }
        })
        .populate({
            path: 'merchant',
            match: { isActive: true }
        })
        .sort({ featuredUntil: 1 });

        // Remove products belonging to inactive stores
        const activeFeaturedProducts = featuredProducts.filter(
            product => product.merchant
        );

        // Find all active merchants
        const merchants = await Merchant.find({
            isActive: true
        }).sort({ storeName: 1 });

        // Render homepage
        res.render('index', {
            title: 'Multi-Merchant Marketplace',
            featuredProducts: activeFeaturedProducts,
            merchants: merchants
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;