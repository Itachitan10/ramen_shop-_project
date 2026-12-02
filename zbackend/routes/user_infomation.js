const express = require('express')
const routes = express.Router() 
const conn= require('../database/database.js')

 const verifytoken = require('../api/midleware.js');


// GET DELIVERY INFORMATION

routes.get("/user_delivery_info", verifytoken, async (req, res) => {
  try {
    const userId = req.id;

    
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




routes.get("/get_user_info", verifytoken, async (req, res) => {
  try {
    const result= await conn( `SELECT first_name, last_name, email, mobile  FROM register  WHERE id = ?`, [req.id]);

    if (result.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      information: {
        fullName: `${result[0].first_name} ${result[0].last_name}`,
        email: result[0].email,
        phone: result[0].mobile,
      },
    });
  } catch (error) {
    console.error("Get user info error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});






routes.put("/update_user_info", verifytoken, async (req, res) => {
  try {
    const { fullName, email, phone, newPassword } = req.body;

    const user = conn( "SELECT id FROM register WHERE id = ?",
      [req.id]
    );

    if (user.length === 0) { 
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const nameParts = fullName.trim().split(/\s+/);
    const first_name = nameParts.shift();
    const last_name = nameParts.join(" ");

    let query;
    let values;

    if (newPassword && newPassword.trim() !== "") {
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      query = `
        UPDATE register
        SET first_name = ?,
            last_name = ?,
            email = ?,
            mobile = ?,
            password = ?
        WHERE id = ?
      `;

      values = [
        first_name,
        last_name,
        email,
        phone,
        hashedPassword,
        req.id,
      ];
    } else {
      query = `
        UPDATE register
        SET first_name = ?,
            last_name = ?,
            email = ?,
            mobile = ?
        WHERE id = ?
      `;

      values = [first_name, last_name, email, phone, req.id];
    }

    await db.promise().query(query, values);

    res.status(200).json({
      success: true,
      message: "User information updated successfully",
    });

  } catch (error) {
    console.error("Update user info error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});



module.exports = routes;