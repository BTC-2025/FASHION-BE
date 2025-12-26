const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const { sequelize } = require('./config/database');

app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/wishlist',require('./routes/wishlistRoutes'))
app.use('/api/address',require('./routes/addressRoutes'))
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/return', require('./routes/returnRoutes'))
app.use('/api/reviews',require('./routes/reviewRoutes'))
app.use('/api/refunds' , require('./routes/refundRoutes'))
app.use('/api/complaints',require('./routes/complaintRoutes'))

sequelize.sync({ alter: false }).then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => console.error('Database sync error:', err));