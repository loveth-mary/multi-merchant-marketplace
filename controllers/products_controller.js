const Product = require('../models/product');
const Merchant = require('../models/merchant');
const User = require('../models/user');
const Category = require('../models/category');
const cloudinary = require('../config/cloudinary');

// Upload an image buffer directly to Cloudinary
const uploadToCloudinary = (file, folder) => {
    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            { folder },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result.secure_url);
            }
        );

        stream.end(file.buffer);
    });
};

// Display all products and search results
exports.getAllProducts = async (req, res, next) => {
    try {
        const searchQuery = req.query.q ? req.query.q.trim() : '';
        const categoryQuery = req.query.category ? req.query.category.trim() : '';

        const filter = {
            isActive: true
        };

        if (categoryQuery) {
            filter.category = {
                $regex: categoryQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                $options: 'i'
            };
        }

        if (searchQuery) {
            const safeSearch = searchQuery.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            );

            filter.$or = [
                { name: { $regex: safeSearch, $options: 'i' } },
                { description: { $regex: safeSearch, $options: 'i' } },
                { category: { $regex: safeSearch, $options: 'i' } }
            ];
        }

        const products = await Product.find(filter).populate('merchant');

        let wishlistProductIds = [];

        if (
            req.session.user &&
            req.session.user.role === 'customer'
        ) {
            const user = await User.findById(
                req.session.user._id
            ).select('wishlist');

            if (user) {
                wishlistProductIds = user.wishlist.map(
                    id => id.toString()
                );
            }
        }

        res.render('products/product', {
            title: searchQuery
                ? 'Search Results: ' + searchQuery
                : categoryQuery
                    ? categoryQuery + ' Products'
                    : 'Explore Products',

            products,
            searchQuery,
            categoryQuery,
            wishlistProductIds
        });

    } catch (error) {
        next(error);
    }
};

// Display an individual product
exports.getSingleProduct = async (req, res, next) => {
    try {
        const product = await Product.findOne({
            _id: req.params.id,
            isActive: true
        }).populate({
            path: 'merchant',
            match: { isActive: true }
        });

        if (!product || !product.merchant) {
            return res.status(404).send('Product not found.');
        }

        res.render('products/single-product', {
            title: product.name,
            product
        });

    } catch (error) {
        next(error);
    }
};

// Display the Add Product page
exports.getAddProductPage = async (req, res, next) => {
    try {
        const categories = await Category.find().sort({ name: 1 });

        res.render('products/add-product', {
            title: 'Add New Product',
            categories
        });

    } catch (error) {
        next(error);
    }
};

// Add a new product
exports.addProduct = async (req, res, next) => {
    try {
        if (!req.session.user) {
            return res.redirect('/users/login');
        }

        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!merchant) {
            return res.status(403).send('Merchant account not found.');
        }

        if (!merchant.isActive) {
            return res.status(403).send('Your store is currently inactive.');
        }

        const categoryName = req.body.category
            ? req.body.category.trim()
            : '';

        const category = await Category.findOne({
            name: {
                $regex: '^' + categoryName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$',
                $options: 'i'
            }
        });

        if (!category) {
            return res.status(400).send('Please select a valid product category.');
        }

        // Upload product images to Cloudinary
        const imagePaths = await Promise.all(
            (req.files || []).map(file =>
                uploadToCloudinary(file, 'marketplace/products')
            )
        );

        const product = new Product({
            merchant: merchant._id,
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            category: category.name,
            stock: req.body.stock,
            images: imagePaths
        });

        await product.save();

        res.redirect('/products');

    } catch (error) {
        next(error);
    }
};

// Delete a product
exports.deleteProduct = async (req, res, next) => {
    try {
        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!merchant) {
            return res.status(403).send('Merchant account not found.');
        }

        const Order = require('../models/order');

        const hasOrders = await Order.exists({
            'items.product': req.params.id
        });

        if (hasOrders) {
            return res.status(400).send(
                'This product is part of an order history and cannot be permanently deleted.'
            );
        }

        const deletedProduct = await Product.findOneAndDelete({
            _id: req.params.id,
            merchant: merchant._id
        });

        if (!deletedProduct) {
            return res.status(404).send('Product not found.');
        }

        res.redirect('/products');

    } catch (error) {
        next(error);
    }
};

// Display the Edit Product page
exports.getEditProductPage = async (req, res, next) => {
    try {
        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!merchant) {
            return res.status(403).send('Merchant account not found.');
        }

        const product = await Product.findOne({
            _id: req.params.id,
            merchant: merchant._id
        });

        if (!product) {
            return res.status(404).send('Product not found.');
        }

        const categories = await Category.find().sort({ name: 1 });

        res.render('products/edit-product', {
            title: 'Edit Product',
            product,
            categories
        });

    } catch (error) {
        next(error);
    }
};

// Update an existing product
exports.updateProduct = async (req, res, next) => {
    try {
        const merchant = await Merchant.findOne({
            owner: req.session.user._id
        });

        if (!merchant) {
            return res.status(403).send('Merchant account not found.');
        }

        const product = await Product.findOne({
            _id: req.params.id,
            merchant: merchant._id
        });

        if (!product) {
            return res.status(404).send('Product not found.');
        }

        const categoryName = req.body.category
            ? req.body.category.trim()
            : '';

        const category = await Category.findOne({
            name: {
                $regex: '^' + categoryName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$',
                $options: 'i'
            }
        });

        if (!category) {
            return res.status(400).send('Please select a valid product category.');
        }

        product.name = req.body.name;
        product.description = req.body.description;
        product.price = req.body.price;
        product.category = category.name;
        product.stock = req.body.stock;

        // Replace existing images only when new images are uploaded
        if (req.files && req.files.length > 0) {
            const newImages = await Promise.all(
                req.files.map(file =>
                    uploadToCloudinary(file, 'marketplace/products')
                )
            );

            product.images = newImages;
        }

        await product.save();

        res.redirect('/products');

    } catch (error) {
        next(error);
    }
};