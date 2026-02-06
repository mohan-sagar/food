const express = require('express');
const adminRouter = express.Router();
const { adminLogin, adminRegister } = require('../controllers/adminController');

adminRouter.post('/login', adminLogin);
adminRouter.post('/register', adminRegister);

module.exports = adminRouter;