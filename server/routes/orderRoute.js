const express = require('express');
const orderRouter = express.Router();
const authMiddleware = require('../middleware/auth');
const { placeOrder, verifyOrder, getUserOrders, getOrders, statusUpdate } = require('../controllers/orderController')

// Admin route - get all orders
orderRouter.get('/getorders', getOrders);

// User routes - protected with authentication
orderRouter.post('/place', authMiddleware, placeOrder);
orderRouter.post('/verify', verifyOrder);
orderRouter.post('/userorders', authMiddleware, getUserOrders);

// Admin route - update order status
orderRouter.post('/status_update', statusUpdate);

module.exports = orderRouter;