const adminModel = require('../models/adminModel');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const createToken = (id) => {
    return jwt.sign({id}, process.env.JWT_SECRET);
}

const adminRegister = async (req, res) => {
    try {
        const { id, password, name } = req.body;

        // Validation
        if (!id || !password || !name) {
            return res.json({success: false, message: "All fields are required"});
        }

        // Check if admin already exists
        const existingAdmin = await adminModel.findOne({id});
        if (existingAdmin) {
            return res.json({success: false, message: "Admin ID already exists"});
        }

        // Hash password for security
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new admin
        const newAdmin = new adminModel({
            id,
            password: hashedPassword,
            name
        });

        const admin = await newAdmin.save();
        
        // Create token
        const token = createToken(admin._id);
        
        return res.json({
            success: true, 
            message: "Admin registered successfully!", 
            token
        });

    } catch (error) {
        console.log(error);
        return res.json({success: false, message: "Error registering admin"});
    }
}


const adminLogin = async (req, res) => {
    const { id, password } = req.body;
      if (!id || !password) {
            return res.json({success: false, message: "All fields are required"});
        }

    const admin = await adminModel.findOne({id});
    

     const isMatch = await bcrypt.compare(password, admin.password);
       if (!isMatch) {
            return res.json({success: false, message: "Invalid credentials"});
        }

    if(admin){
        const token = createToken(admin._id);
        return res.json({success:true, message : "Login Successfully!", token}); 
    }
    return res.json({success:false, message:"Invalid Credential"});
}

module.exports = {
    adminRegister,
    adminLogin
}