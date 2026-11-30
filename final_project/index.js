const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session')
const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const app = express();

app.use(express.json());

app.use("/customer",session({secret:"fingerprint_customer",resave: true, saveUninitialized: true}))

app.use("/customer/auth/*", function auth(req,res,next) {
    // Check if the user has an authorization session
    if (req.session.authorization) {
        // Retrieve the access token from the session
        let token = req.session.authorization.accessToken;
        // Verify the access token
        jwt.verify(token, "access", (err, user) => {
            if (!err) {
                // Allow the authenticated user to continue
                req.user = user;
                next();
            } else {
                // Reject an invalid or expired token
                return req.statusCode(403).json({
                    message: "User not authenticated"
                });
            }
        });
    } else {
        // Reject users who are not logged in
        return res.status(403).json({
            message: "User not logged in"
        });
    }
});
 
const PORT =5000;

app.use("/customer", customer_routes);
app.use("/", genl_routes);

app.listen(PORT,()=>console.log("Server is running"));
