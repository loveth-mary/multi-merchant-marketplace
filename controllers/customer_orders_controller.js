const Order = require('../models/order');


// Display a customer's orders
exports.getOrders = async (req, res, next) => {

    try {

        const orders = await Order.find({
            user: req.session.user._id
        })
        .populate('items.merchant')
        .populate('items.product')
        .sort({ createdAt: -1 });


        const customerOrders = orders.map(order => {

            const orderData = order.toObject();

            const activeItems = orderData.items.filter(
                item => item.itemStatus !== 'cancelled'
            );


            // Calculate overall delivery status
            if (activeItems.length === 0) {

                orderData.displayOrderStatus = 'cancelled';

            } else if (
                activeItems.every(
                    item => item.itemStatus === 'delivered'
                )
            ) {

                orderData.displayOrderStatus = 'delivered';

            } else if (
                activeItems.every(item =>
                    ['shipped', 'delivered'].includes(item.itemStatus)
                )
            ) {

                orderData.displayOrderStatus = 'shipped';

            } else if (
                activeItems.some(
                    item => item.itemStatus === 'processing'
                )
            ) {

                orderData.displayOrderStatus = 'processing';

            } else {

                orderData.displayOrderStatus = 'pending';

            }


            // Calculate overall payment status across ALL merchants
            if (activeItems.length === 0) {

                orderData.displayPaymentStatus = 'cancelled';

            } else if (
                activeItems.every(item => item.paymentReceived === true)
            ) {

                orderData.displayPaymentStatus = 'paid';

            } else {

                orderData.displayPaymentStatus = 'pending';

            }


            return orderData;

        });


        res.render('users/orders', {
            title: 'My Orders',
            orders: customerOrders
        });

    } catch (error) {

        next(error);

    }

};