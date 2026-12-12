const Cart = require('../models/cart');
const cartHelper = require('../utils/cart');

module.exports = async (req, res, next) => {
    try {
        res.locals.cartCount = await cartHelper.getCartCount(req);

        let items = [];

        if (req.session.user) {
            const cart = await Cart.findOne({
                user: req.session.user._id
            }).select('items');

            if (cart) items = cart.items;
        } else {
            items = req.session.cart || [];
        }

        res.locals.cartQuantities = {};

        items.forEach(item => {
            res.locals.cartQuantities[item.product.toString()] =
                item.quantity;
        });

        next();
    } catch (error) {
        next(error);
    }
};