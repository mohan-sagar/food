const userModel = require('../models/userModel');
const orderModel = require('../models/orderModel');
require('dotenv').config();

// Get all orders (for admin)
const getOrders = async (req, res) => {
    try{
        const orders = await orderModel.find({});
        return res.status(200).json({success:true, orders});
    } catch (err) {
        console.log(err);
        return res.status(501).json({success:false, message:"Error"});
    }
}

// Place the order without payment gateway
const placeOrder = async (req, res) => {
    try{
        const { userId, items, amount, address, paymentMethod } = req.body;

        // Validate required fields
        if (!userId || !items || !amount || !address) {
            return res.json({
                success: false, 
                message: "Missing required fields"
            });
        }

        // Validate items array
        if (!Array.isArray(items) || items.length === 0) {
            return res.json({
                success: false, 
                message: "Cart is empty"
            });
        }

        // Create new order
        const newOrder = new orderModel({
            userId: userId,
            items: items,
            amount: amount,
            address: address,
            payment: paymentMethod === 'cod' ? false : true, // COD = false, Online = true
            status: "Food Processing",
            date: new Date()
        });
        
        // Save order to database
        await newOrder.save();
        
        // Clear user's cart after successful order
        await userModel.findByIdAndUpdate(userId, {cartData: {}});

        return res.json({
            success: true, 
            message: "Order placed successfully!",
            orderId: newOrder._id
        });

    } catch(err) {
        console.log(err);
        return res.json({
            success: false, 
            message: "Error placing order"
        });
    }
}

// Verify/Confirm the order (can be used for payment confirmation if needed later)
const verifyOrder = async (req, res) => {
    const { orderId, paymentStatus } = req.body;
    
    try{
        if (!orderId) {
            return res.json({
                success: false, 
                message: "Order ID is required"
            });
        }

        // Check if order exists
        const order = await orderModel.findById(orderId);
        if (!order) {
            return res.json({
                success: false, 
                message: "Order not found"
            });
        }

        // Update payment status
        await orderModel.findByIdAndUpdate(orderId, {
            payment: paymentStatus === true || paymentStatus === 'true'
        });
        
        return res.json({
            success: true, 
            message: paymentStatus ? "Payment confirmed" : "Payment pending"
        });
        
    } catch (err) {
        console.log(err);
        return res.json({
            success: false, 
            message: "Error verifying order"
        });
    }
}

// Get user's orders for frontend
const getUserOrders = async (req, res) => {
    try{
        const orders = await orderModel.find({userId: req.body.userId});
        return res.json({success:true, data:orders});
    } catch(err) {
        console.log(err);
        return res.json({success:false, message: "Error"});
    }
}

// Update order status (for admin)
const statusUpdate = async (req, res) => {
    const { status, orderId } = req.body;

    try{
        // Validate inputs
        if (!status || !orderId) {
            return res.json({
                success: false, 
                message: "Status and Order ID are required"
            });
        }

        // Update order status
        await orderModel.findByIdAndUpdate(orderId, {status: status});
        return res.json({success:true, message:"Status Updated"});
    } catch(err) {
        console.log(err);
        return res.json({success:false, message:"Error"});
    }
}

module.exports = {
    getOrders,
    placeOrder,
    verifyOrder,
    getUserOrders,
    statusUpdate,
}