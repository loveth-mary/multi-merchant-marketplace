const express = require('express');
const router = express.Router();

const productsController = require('../controllers/products_controller');
const { requireMerchant } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Display all products
router.get('/', productsController.getAllProducts);

// Display the Add Product page
router.get('/add', requireMerchant, productsController.getAddProductPage);

// Add a new product
router.post(
'/add',
requireMerchant,
upload.array('images', 5),
productsController.addProduct
);

// Display an Individual Product
router.get('/:id', (req, res, next) => {
    const referrer = req.get('Referer');

    if (referrer) {
        try {
            const previousPage = new URL(referrer);
            
            if (previousPage.host === req.get('host')) {
                req.session.cartReturnTo =
                    previousPage.pathname + previousPage.search;
            }
        } catch (error) {
            // Ignore invalid referrer URLs.
        }
    }

    next();
}, productsController.getSingleProduct);

// Display the Edit Product page
router.get(
'/:id/edit',
requireMerchant,
productsController.getEditProductPage
);

// Update product details and photographs
router.post(
'/:id/edit',
requireMerchant,
upload.array('images', 5),
productsController.updateProduct
);

// Delete a product
router.post(
'/:id/delete',
requireMerchant,
productsController.deleteProduct
);

module.exports = router;