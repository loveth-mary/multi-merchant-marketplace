const express = require('express');
const router = express.Router();

const pages = {

    about: {
        title: 'About Our Marketplace',
        heading: 'About Our Marketplace',
        intro: 'Welcome to Multi-Merchant Marketplace, a platform designed to bring buyers and independent merchants together in one convenient online shopping destination.',
        sections: [
            {
                heading: 'Our Purpose',
                paragraphs: [
                    'Our marketplace provides a shared platform where merchants can showcase their products and customers can discover and shop from different stores.',
                    'We aim to make online shopping convenient while creating opportunities for independent merchants to reach more customers.'
                ]
            },
            {
                heading: 'What We Offer',
                paragraphs: [
                    'Customers can explore products, discover different merchants, manage their shopping carts and place orders through one marketplace.',
                    'Merchants can register, create their stores, manage products and monitor customer orders.'
                ]
            },
            {
                heading: 'Our Marketplace Community',
                paragraphs: [
                    'We believe that connecting buyers and sellers creates opportunities for business growth and convenient shopping.'
                ]
            }
        ]
    },

    'how-it-works': {
        title: 'How Our Marketplace Works',
        heading: 'How Our Marketplace Works',
        intro: 'Our marketplace makes it easier for customers and merchants to connect.',
        sections: [
            {
                heading: 'For Customers',
                list: [
                    'Browse available products and categories.',
                    'Discover products from different merchants.',
                    'Add products to your shopping cart.',
                    'Place orders through the checkout process.',
                    'Log in to your account to manage and track your orders.'
                ]
            },
            {
                heading: 'For Merchants',
                list: [
                    'Register for a merchant account.',
                    'Set up your store profile.',
                    'Add products and manage product information.',
                    'Receive and manage customer orders.',
                    'Update order fulfilment statuses.'
                ]
            },
            {
                heading: 'Getting Started',
                paragraphs: [
                    'Customers can begin shopping by exploring our products. Merchants can join by registering through the Become a Merchant link.'
                ]
            }
        ]
    },

    contact: {
        title: 'Contact Us',
        heading: 'Contact Us',
        intro: 'We welcome your questions, feedback and enquiries.',
        sections: [
            {
                heading: 'Email Support',
                paragraphs: [
                    'For general enquiries and assistance, contact us by email.'
                ],
                links: [
                    {
                        text: 'lovethmary.dev@gmail.com',
                        url: 'mailto:lovethmary.dev@gmail.com'
                    }
                ]
            },
            {
                heading: 'WhatsApp',
                paragraphs: [
                    'You can also reach us through WhatsApp for enquiries and assistance.'
                ],
                links: [
                    {
                        text: 'Chat with us on WhatsApp',
                        url: 'https://wa.me/2348143075874'
                    }
                ]
            }
        ]
    },

    help: {
        title: 'Help Centre',
        heading: 'Help Centre',
        intro: 'Find information to help you use our marketplace.',
        sections: [
            {
                heading: 'Shopping Assistance',
                paragraphs: [
                    'You can browse products, explore merchant stores, add products to your cart and proceed to checkout when ready.'
                ]
            },
            {
                heading: 'Account Assistance',
                paragraphs: [
                    'Customers and merchants can register and log in to access their respective account features.'
                ]
            },
            {
                heading: 'Orders and Delivery',
                paragraphs: [
                    'Customers can access their orders through their accounts. Delivery arrangements and updates may depend on the merchant handling an order.'
                ]
            },
            {
                heading: 'Need More Help?',
                paragraphs: [
                    'If you need additional assistance, please contact us.'
                ],
                links: [
                    {
                        text: 'Contact Customer Support',
                        url: '/info/contact'
                    }
                ]
            }
        ]
    },

    faqs: {
        title: 'Frequently Asked Questions',
        heading: 'Frequently Asked Questions',
        intro: 'Here are answers to some common questions about using our marketplace.',
        sections: [
            {
                heading: 'How do I shop on the marketplace?',
                paragraphs: [
                    'Browse products, select the items you want, add them to your cart and proceed to checkout.'
                ]
            },
            {
                heading: 'Do I need an account to shop?',
                paragraphs: [
                    'You can browse products without an account. Creating an account allows you to access customer account features and manage your orders.'
                ]
            },
            {
                heading: 'How do I become a merchant?',
                paragraphs: [
                    'Use the Become a Merchant link to register for a merchant account and set up your store.'
                ],
                links: [
                    {
                        text: 'Register as a Merchant',
                        url: '/users/register'
                    }
                ]
            },
            {
                heading: 'How can I track my order?',
                paragraphs: [
                    'Log in to your customer account and visit the My Orders section to view your orders and their available status updates.'
                ],
                links: [
                    {
                        text: 'Go to Customer Login',
                        url: '/users/login'
                    }
                ]
            },
            {
                heading: 'How can I contact the marketplace?',
                paragraphs: [
                    'You can reach us through our email address or WhatsApp contact.'
                ],
                links: [
                    {
                        text: 'Contact Us',
                        url: '/info/contact'
                    }
                ]
            }
        ]
    },

    delivery: {
        title: 'Delivery Information',
        heading: 'Delivery Information',
        intro: 'Information about order fulfilment and delivery on our marketplace.',
        sections: [
            {
                heading: 'Order Fulfilment',
                paragraphs: [
                    'Orders are managed by the merchants selling the products. Each merchant is responsible for preparing and fulfilling their orders.'
                ]
            },
            {
                heading: 'Delivery Arrangements',
                paragraphs: [
                    'Delivery arrangements, delivery locations, charges and estimated delivery times may vary depending on the merchant and the products ordered.',
                    'Customers should confirm relevant delivery details with the merchant where necessary.'
                ]
            },
            {
                heading: 'Order Updates',
                paragraphs: [
                    'Customers can log in to their accounts to view available order status updates.'
                ]
            },
            {
                heading: 'Delivery Enquiries',
                paragraphs: [
                    'For questions about a specific order, please contact the relevant merchant or reach out to our support contact.'
                ]
            }
        ]
    },

    returns: {
        title: 'Returns and Refunds',
        heading: 'Returns and Refunds Policy',
        intro: 'We want customers to have a clear understanding of how returns and refund enquiries are handled.',
        sections: [
            {
                heading: 'Requesting a Return',
                paragraphs: [
                    'If you receive a product that is damaged, incorrect or significantly different from what was described, contact the merchant responsible for the order as soon as possible.',
                    'Include your order details and a clear explanation of the issue.'
                ]
            },
            {
                heading: 'Refund Enquiries',
                paragraphs: [
                    'Refund requests should first be discussed with the merchant responsible for the product.',
                    'The outcome of a request may depend on the circumstances of the order, the product and applicable consumer protection requirements.'
                ]
            },
            {
                heading: 'Important Information',
                paragraphs: [
                    'Products should not be returned without first contacting the relevant merchant and agreeing on the return arrangements.',
                    'Nothing in this policy is intended to limit any rights customers have under applicable law.'
                ]
            },
            {
                heading: 'Need Assistance?',
                paragraphs: [
                    'Contact us if you need help directing a return or refund enquiry.'
                ],
                links: [
                    {
                        text: 'Contact Us',
                        url: '/info/contact'
                    }
                ]
            }
        ]
    },

    privacy: {
        title: 'Privacy Policy',
        heading: 'Privacy Policy',
        intro: 'This Privacy Policy explains how Multi-Merchant Marketplace handles information provided by users of the platform.',
        sections: [
            {
                heading: 'Information We Collect',
                paragraphs: [
                    'Information provided during registration and account management may include names, email addresses, contact details and delivery addresses.',
                    'Information relating to shopping carts, orders, products and merchant stores may also be processed to operate the marketplace.'
                ]
            },
            {
                heading: 'How Information Is Used',
                paragraphs: [
                    'Information is used to create and manage accounts, process orders, support merchants and customers, maintain platform security and improve marketplace operations.'
                ]
            },
            {
                heading: 'Information Sharing',
                paragraphs: [
                    'Certain information may be shared with the merchant responsible for fulfilling an order when necessary to process and deliver that order.',
                    'Information may also be disclosed where required by applicable law or to protect the security and proper operation of the platform.'
                ]
            },
            {
                heading: 'Data Security',
                paragraphs: [
                    'We take reasonable measures to protect information handled through the marketplace. However, no online platform can guarantee absolute security.'
                ]
            },
            {
                heading: 'Your Privacy',
                paragraphs: [
                    'Users may contact us with questions or requests relating to their personal information.'
                ]
            },
            {
                heading: 'Contact',
                paragraphs: [
                    'For privacy-related enquiries, email lovethmary.dev@gmail.com.'
                ]
            }
        ]
    },

    terms: {
        title: 'Terms and Conditions',
        heading: 'Terms and Conditions',
        intro: 'By accessing or using Multi-Merchant Marketplace, you agree to comply with these terms.',
        sections: [
            {
                heading: 'Use of the Platform',
                paragraphs: [
                    'Users must provide accurate information when creating accounts and must use the platform responsibly and lawfully.'
                ]
            },
            {
                heading: 'Customer Responsibilities',
                paragraphs: [
                    'Customers are responsible for providing accurate order and delivery information and reviewing product details before placing orders.'
                ]
            },
            {
                heading: 'Merchant Responsibilities',
                paragraphs: [
                    'Merchants are responsible for the accuracy of their product listings, pricing, stock information and fulfilment of their orders.'
                ]
            },
            {
                heading: 'Products and Transactions',
                paragraphs: [
                    'Products are listed by independent merchants. Product descriptions, availability and fulfilment are the responsibility of the relevant merchant.',
                    'The marketplace provides the platform through which customers and merchants can connect.'
                ]
            },
            {
                heading: 'Account Security',
                paragraphs: [
                    'Users are responsible for keeping their login credentials secure and notifying us of suspected unauthorised account access.'
                ]
            },
            {
                heading: 'Changes to These Terms',
                paragraphs: [
                    'These terms may be updated when necessary. Continued use of the platform after an update constitutes acceptance of the revised terms.'
                ]
            },
            {
                heading: 'Contact',
                paragraphs: [
                    'For questions about these terms, contact lovethmary.dev@gmail.com.'
                ]
            }
        ]
    },

    'merchant-terms': {
        title: 'Merchant Terms and Conditions',
        heading: 'Merchant Terms and Conditions',
        intro: 'These terms apply to merchants who register and operate stores on Multi-Merchant Marketplace.',
        sections: [
            {
                heading: 'Merchant Registration',
                paragraphs: [
                    'Merchants must provide accurate registration and store information. Merchants must maintain the accuracy of their account and contact details.'
                ]
            },
            {
                heading: 'Product Listings',
                paragraphs: [
                    'Merchants are responsible for ensuring that their product names, descriptions, prices, images and stock information are accurate.',
                    'Merchants must not list unlawful, counterfeit or prohibited products.'
                ]
            },
            {
                heading: 'Orders and Fulfilment',
                paragraphs: [
                    'Merchants are responsible for managing customer orders, maintaining stock information and fulfilling orders in a timely and responsible manner.',
                    'Merchants should update order statuses accurately.'
                ]
            },
            {
                heading: 'Customer Information',
                paragraphs: [
                    'Customer information obtained through marketplace transactions must only be used for legitimate order fulfilment and related customer service purposes.',
                    'Merchants must handle customer information responsibly and protect its confidentiality.'
                ]
            },
            {
                heading: 'Account Conduct',
                paragraphs: [
                    'Merchants must not misuse the platform, mislead customers or engage in fraudulent or unlawful activity.'
                ]
            },
            {
                heading: 'Platform Administration',
                paragraphs: [
                    'The marketplace administration may review merchant accounts and take appropriate action where platform rules are violated.'
                ]
            },
            {
                heading: 'Contact',
                paragraphs: [
                    'Merchants may contact the marketplace for assistance or clarification.'
                ],
                links: [
                    {
                        text: 'Contact Us',
                        url: '/info/contact'
                    }
                ]
            }
        ]
    },

    cookies: {
        title: 'Cookie Policy',
        heading: 'Cookie Policy',
        intro: 'This page explains how cookies and similar browser technologies may be used on Multi-Merchant Marketplace.',
        sections: [
            {
                heading: 'What Are Cookies?',
                paragraphs: [
                    'Cookies are small pieces of information stored by a website in your browser. They can help websites remember information between visits and requests.'
                ]
            },
            {
                heading: 'How We Use Cookies',
                paragraphs: [
                    'Our marketplace may use cookies to support login sessions, maintain shopping cart functionality and improve the operation and security of the platform.'
                ]
            },
            {
                heading: 'Managing Cookies',
                paragraphs: [
                    'You can manage or delete cookies through your browser settings. Disabling certain cookies may affect features that depend on them, including account sessions and shopping cart functionality.'
                ]
            },
            {
                heading: 'Contact',
                paragraphs: [
                    'For questions about this policy, contact lovethmary.dev@gmail.com.'
                ]
            }
        ]
    },

    tracking: {
        title: 'Order Tracking',
        heading: 'Track Your Order',
        intro: 'You can check your order information and available fulfilment updates through your customer account.',
        sections: [
            {
                heading: 'How to View Your Orders',
                list: [
                    'Log in to your customer account.',
                    'Open the My Orders section in your customer navigation menu.',
                    'Select the order you want to review.',
                    'Check the available order and delivery status.'
                ]
            },
            {
                heading: 'Order Status',
                paragraphs: [
                    'Order statuses may include processing, shipped, delivered or cancelled, depending on the updates made by the merchant.'
                ]
            },
            {
                heading: 'Need Help?',
                paragraphs: [
                    'If you have questions about an order, contact the merchant responsible for the order or reach out to us.'
                ],
                links: [
                    {
                        text: 'Contact Us',
                        url: '/info/contact'
                    }
                ]
            }
        ]
    }

};

// Display footer information pages
router.get('/:slug', (req, res, next) => {

    const page = pages[req.params.slug];

    if (!page) {
        return next();
    }

    res.render('footer/info', {
        title: page.title,
        page
    });

});

module.exports = router;