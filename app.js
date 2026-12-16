require('dotenv').config();

const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const compression = require('compression');
const helmet = require('helmet');
const methodOverride = require('method-override');
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const flash = require('connect-flash');
const expressLayouts = require('express-ejs-layouts');
const rateLimit = require('express-rate-limit');

const connectDB = require('./connect_db');

const indexRouter = require('./routes/index');
const productRouter = require('./routes/product');
const usersRouter = require('./routes/users');
const merchantRouter = require('./routes/merchant');
const cartRouter = require('./routes/cart');
const adminRouter = require('./routes/admin');
const cartLocals = require('./middleware/cart-locals');
const footerRouter = require('./routes/footer');
const adminPasswordResetRoutes = require('./routes/admin-password-reset');

const app = express();

app.set('trust proxy', 1);

connectDB();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(compression());

app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "https://cdn.jsdelivr.net"],
            styleSrc: ["'self'", "https://cdn.jsdelivr.net"],
            imgSrc: ["'self'", "data:", "https://res.cloudinary.com"],
            fontSrc: ["'self'", "https://cdn.jsdelivr.net", "data:"]
        }
    }
}));

app.use(methodOverride('_method'));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI
    }),
    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
    }
}));

app.use(flash());

const limiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-8',
    legacyHeaders: false
});

app.use(limiter);

app.use((req, res, next) => {

    res.locals.user = req.session.user;
    res.locals.currentPath = req.path;

    next();

});

app.use(cartLocals);

app.use(expressLayouts);
app.set('layout', 'layouts/main');

// Application routes
app.use('/admin/password-reset', adminPasswordResetRoutes);
app.use('/admin', adminRouter);
app.use('/', indexRouter);
app.use('/products', productRouter);
app.use('/users', usersRouter);
app.use('/merchant', merchantRouter);
app.use('/cart', cartRouter);
app.use('/info', footerRouter);

app.use((req, res, next) => {

    const error = new Error('Page not found');
    error.status = 404;

    next(error);

});

app.use((err, req, res, next) => {

    console.error(err);

    res.status(err.status || 500).render('error', {

        title: 'Error',

        message: err.status === 404
            ? 'Page not found'
            : 'Something went wrong. Please try again.',

        error: process.env.NODE_ENV === 'development' ? err : {}

    });

});

module.exports = app;