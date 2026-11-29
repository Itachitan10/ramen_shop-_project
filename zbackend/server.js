const express = require('express')
const cors = require('cors')
require('dotenv').config()
const session = require('express-session');
const path = require('path')
const app = express()



const previewRegex = /^https:\/\/ramen-shop-project(-[a-z0-9-]+)?-itachitans-projects\.vercel\.app$/

app.use(cors({
    origin: function (origin, callback) {
        const allowed = [
            'http://localhost:3000',
            'http://localhost:5173',
            'https://ramen-shop-project.vercel.app'
        ]
        if (!origin || allowed.includes(origin) || previewRegex.test(origin)) {
            callback(null, true)
        } else {
            callback(null, false)
        }
    },
    credentials: true
}))
// console.log('Session secret:', process.env.CORS); // Debugging line



// ma-save ang original request body na ipinapadala ni PayMongo
app.use(express.json({
    verify: (req, res, buf) => {
        req.rawBody = Buffer.from(buf);
    }
}));
app.use(session({ secret: 'yourSecret', resave: false, saveUninitialized: true }));
// app.use(passport.initialize());
// app.use(passport.session());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}))

// app.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
// app.get('/auth/google/callback',
//   passport.authenticate('google', { failureRedirect: '/login' }),
//   (req, res) => res.redirect('http://localhost:3000/dashboard')
// );


const register = require('./routes/register')
const login =require('./routes/login')
const product= require('./api/procductname')
const user_cart = require('./api/user_cart')
const delete_item = require('./api/remove')
const forgot_password = require('./routes/forgot_passwrod')
const orders = require('./api/orders')
const  user_information= require('./routes/user_infomation')

app.use('/image', express.static(path.join(__dirname, 'routes/image')))
app.use('/' , product)
app.use('/' , login)
app.use('/', register)
app.use('/', user_cart)
app.use('/' , delete_item)
app.use('/', forgot_password)
app.use('/', orders)
app.use('/' , user_information)



const port = process.env.PORT || 4000

console.log(port ,' this is port');
app.listen(port, () =>{ 
    console.log(`running on port ${port}`);

})

