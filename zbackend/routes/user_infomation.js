const express = require('express')
const routes = express.Router() 
const conn= require('../database/database.js')
const jwt = require("jsonwebtoken");
const { useId } = require('react');

const verifytoken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token required",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.id = decoded.userid;

    next();
  } catch (error) {
    console.log("JWT ERROR:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }
};

// GET DELIVERY INFORMATION

routes.get("/user_delivery_info", verifytoken, async (req, res) => {
  try {
    const userId = req.id;
    console.log(userId);
    
    const sql = `SELECT full_name, mobile_number, address, city, postal_code
      FROM user_delivery_info  WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1
    `;

    const result = await conn(sql, [userId]);
    console.log(result);
    

    if (!result || result.length === 0) {
      return res.status(200).json({
        success: true,
        hasSavedData: false,
        deliveryDetails: null,
      });
    }

    const data = result[0];


    return res.status(200).json({
      success: true,
      hasSavedData: true,
      deliveryDetails: {
        fullName: data.full_name,
        phone: data.mobile_number,
        address: data.address,
        city: data.city,
        postalCode: data.postal_code,
      },
    });

  } catch (error) {
    console.error("GET DELIVERY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch delivery information",
    });
  }
});

module.exports = routes;