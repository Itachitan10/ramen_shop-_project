const express = require('express')
const routes = express.Router()
const jwt =require('jsonwebtoken')
const conn = require('../database/database')
const  createCheckoutSession = require("../api/paymongo")
const crypto = require('crypto');
require('dotenv').config();
const  verifytoken  = (req , res , next ) =>{ 
  try{
    const token = req.headers.authorization?.split(" ")[1];
    const decoded =jwt.verify(token , process.env.JWT_SECRET)
    req.id = decoded.userid
     next()
  }catch(error){ 
   

    return res.status(401).json({
      mess: "Invalid token"
    });

  }

}







routes.post('/orders', verifytoken,  async (req, res) => {
  try{ 
    const userId = req.id;
    const  registerd_user = await conn( 'SELECT id FROM register WHERE id = ?',[userId]);

if (registerd_user.length === 0) {
    return res.status(401).json({
        success: false,
        message: 'Invalid user token.'
    });
  }
    
    const { full_name,   mobile_number, address, city,postal_code,delivery_option, payment_method, items} = req.body;

    // delivery_option
    if (!full_name || !mobile_number ||  !address ||!city ||!postal_code || !delivery_option ||!payment_method ||!Array.isArray(items) ||items.length === 0) {
    return res.status(400).json({
        success: false,
        message: 'Please complete all checkout information.'
    });
      }

      const validDeliveryOptions = ['Standard delivery', 'Express delivery'];
      const validPaymentMethods = ['Cash on Delivery', 'GCash']; 
      if (typeof delivery_option !== 'string' || !validDeliveryOptions.includes(delivery_option))
        return res.status(400).json({
        success: false,
        message: 'Invalid delivery option'
       });   
       
        if(typeof payment_method !== 'string' || !validPaymentMethods.includes(payment_method)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment method.'
            });
        }
          for (const product of items) {
              const product_id = Number(product.product_id);
              const quantity = Number(product.quantity);

              if (!product_id || !quantity || quantity <= 0) {
                  return res.status(400).json({
                      success: false,
                      message: 'Invalid product ID or quantity.'
                  });
              }
          }
              let subtotal   = 0;  
              const orderItems = []
                  for(const product of items) {

                    const result = await conn( 'SELECT product_id, price FROM products WHERE product_id = ?',  [product.product_id]);
                    if (result.length === 0) {
                        return res.status(404).json({
                            success: false,
                            message: 'Product not found.'
                        });
                    }

                    const price = Number(result[0].price);
                    const quantity = Number(product.quantity);

                    subtotal += price * quantity

                     orderItems.push({
                        product_id: product.product_id,
                        quantity: quantity,
                        price: price
                    });
                }
            
                 // Delivery fee
                const delivery_fee = delivery_option === 'Standard delivery' ? 49 : 99;

                // Initial statuses
                const payment_status = 'Unpaid';
                const order_status = 'Pending';

                // Total amount
                const total_amount = Number(subtotal) + delivery_fee;


                // QUERY 1: SAVE / UPDATE USER DELIVERY INFORMATION
                    await conn(
                        `INSERT INTO user_delivery_info ( user_id,full_name, mobile_number, address, city,  postal_code) VALUES (?, ?, ?, ?, ?, ?)ON DUPLICATE KEY UPDATE
                            full_name = VALUES(full_name),
                            mobile_number = VALUES(mobile_number),
                            address = VALUES(address),
                            city = VALUES(city),
                            postal_code = VALUES(postal_code)`,
                        [
                            userId,
                            full_name,
                            mobile_number,
                            address,
                            city,
                            postal_code
                        ]
                    );


                    // QUERY 2: CREATE USER ORDER
                    const orderResult = await conn(
                        `INSERT INTO orders (
                            user_id,
                            delivery_option,
                            delivery_fee,
                            payment_method,
                            subtotal,
                            total_amount,
                            order_status,
                            payment_status
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                        [
                            userId,
                            delivery_option,
                            delivery_fee,
                            payment_method,
                            subtotal,
                            total_amount,
                            order_status,
                            payment_status
                        ]
                    );

const orderId = orderResult.insertId;

if (!orderId || !total_amount) {
    return res.status(400).json({
        success: false,
        message: 'Failed to create order.'
    });
}


// GCASH PAYMENT
if (payment_method === 'GCash') {

    const amount = Math.round(Number(total_amount) * 100);

    const checkoutSession = await createCheckoutSession(amount, orderId);

    const checkoutUrl = checkoutSession.attributes.checkout_url;

    await conn(
        `UPDATE orders
         SET paymongo_checkout_session_id = ?,
             paymongo_checkout_url = ?
         WHERE order_id = ?`,
        [
            checkoutSession.id,
            checkoutUrl,
            orderId
        ]
    );

    return res.status(201).json({
        success: true,
        orderId,
        checkoutUrl
    });

} else {

    // CASH ON DELIVERY
    await conn(
        `DELETE FROM user_cart WHERE userid = ?`,
        [userId]
    );

    return res.status(201).json({
        success: true,
        message: 'Order placed successfully.',
        orderId,
        paymentMethod: 'COD',
        paymentStatus: 'Unpaid'
    });
}
                     
                    
            } catch (error) {
            console.error("Order error:", error);
            return res.status(500).json({
              success: false,
              message: "Something went wrong while placing your order."
            });
             }
    
           
             
         
  
});




routes.post('/webhooks/paymongo', async (req, res) => {
    try {
        // 1. Get webhook secret
        const webhookSecret = process.env.PAYMONGO_WEBHOOK_SECRET;

        if (!webhookSecret) {
            console.error('Missing PAYMONGO_WEBHOOK_SECRET');
            return res.sendStatus(500);
        }

        // 2. Get raw body and signature
        const rawBody = req.rawBody;
        const signatureHeader = req.headers['paymongo-signature'];

        if (!rawBody || !signatureHeader) {
            console.error('Missing raw body or PayMongo signature');
            return res.sendStatus(400);
        }

        // 3. Parse PayMongo signature
        const signatureParts = {};

        signatureHeader.split(',').forEach(part => {
            const [key, value] = part.trim().split('=');
            signatureParts[key] = value;
        });

        const timestamp = signatureParts.t;

        if (!timestamp || !/^\d+$/.test(timestamp)) {
            console.error('Invalid webhook timestamp');
            return res.sendStatus(401);
        }

        // 4. Generate expected signature
        const signedPayload = `${timestamp}.${rawBody.toString('utf8')}`;

        const expectedSignature = crypto
            .createHmac('sha256', webhookSecret)
            .update(signedPayload)
            .digest('hex');

        // 5. Determine test or live signature
        const event = req.body?.data;
        const livemode = event?.attributes?.livemode;

        if (typeof livemode !== 'boolean') {
            console.error('Invalid PayMongo livemode');
            return res.sendStatus(400);
        }

        const receivedSignature = livemode
            ? signatureParts.li
            : signatureParts.te;

        if (
            !receivedSignature ||
            !/^[a-f0-9]{64}$/i.test(receivedSignature)
        ) {
            console.error('Invalid received signature');
            return res.sendStatus(401);
        }

        // 6. Secure signature comparison
        const expectedBuffer = Buffer.from(expectedSignature, 'hex');
        const receivedBuffer = Buffer.from(receivedSignature, 'hex');

        if (
            expectedBuffer.length !== receivedBuffer.length ||
            !crypto.timingSafeEqual(
                expectedBuffer,
                receivedBuffer
            )
        ) {
            console.error('Invalid PayMongo webhook signature');
            return res.sendStatus(401);
        }

        console.log('PayMongo webhook signature verified');

        // 7. Get event information
        const eventType = event?.attributes?.type;

        console.log('PayMongo Event:', eventType);

        // 8. Process successful payment
        if (eventType === 'checkout_session.payment.paid') {

            const checkoutSession = event.attributes.data;
            const checkoutSessionId = checkoutSession?.id;

            if (!checkoutSessionId) {
                console.error('Missing checkout session ID');
                return res.sendStatus(400);
            }

            // Update matching unpaid order only
            const sql = `
                UPDATE orders
                SET payment_status = 'Paid'
                WHERE paymongo_checkout_session_id = ?
                AND payment_status = 'Unpaid'
            `;

            const result = await conn(sql, [checkoutSessionId]);

            if (result.affectedRows === 0) {
                console.log(
                    'No unpaid order updated. Already paid or order not found:',
                    checkoutSessionId
                );
            } else {
                console.log(
                    'Payment successfully updated:',
                    checkoutSessionId
                );
            }
        }

        // 9. Acknowledge webhook
        return res.status(200).json({
            received: true
        });

    } catch (error) {
        console.error('PAYMONGO WEBHOOK ERROR:', error);

        return res.status(500).json({
            received: false,
            message: 'Webhook processing failed'
        });
    }
});









module.exports = routes








