//[SECTION] Dependencies and Modules
const express = require('express');
const userController = require('../controllers/user');
const { verify, verifyAdmin } = require("../auth");

//[SECTION] Routing Component
const router = express.Router();


// [SECTION] USER REGISTRATION
// Endpoint: POST /users/register
router.post('/register', userController.registerUser);

// [SECTION] USER LOGIN
// Endpoint: POST /users/login
router.post('/login', userController.loginUser);

// [SECTION] GET USER DETAILS
// Endpoint: GET /users/details
// Access: Authenticated users only
router.get('/details', verify, userController.getUserDetails);

// [SECTION] SET USER AS ADMIN
// Endpoint: PATCH /users/:id/set-as-admin
// Access: Admin only
router.patch('/:id/set-as-admin', verify, verifyAdmin, userController.setUserAsAdmin);

// [SECTION] UPDATE PASSWORD
// Endpoint: PATCH /users/update-password
// Access: Authenticated users only
router.patch('/update-password', verify, userController.updatePassword);

module.exports = router;

