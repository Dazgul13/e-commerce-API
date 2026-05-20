// It's assumed you have these models and modules set up in your project.
const User = require('../models/User'); // Assuming you have a User model
const bcrypt = require('bcrypt');
const auth = require('../auth'); // Assuming you have an auth module for creating tokens
// Import the error handler
const { errorHandler } = require('../errorHandler');
/*
Function: User Registration
Endpoint: /users/register
Method: POST
*/
module.exports.registerUser = (req, res) => {

    // Checks if the email is in the right format
    if (!req.body.email.includes("@")){
        // if the email is not in the right format, send a message 'Invalid email format'.
        return res.status(400).send({ message: 'Invalid email format' });
    }
    // Checks if the mobile number has the correct number of characters
    else if (req.body.mobileNo.length !== 11){
        // if the mobile number is not in the correct number of characters, send a message 'Mobile number is invalid'.
        return res.status(400).send({ message: 'Mobile number is invalid' });
    }
    // Checks if the password has atleast 8 characters
    else if (req.body.password.length < 8) {
        // If the password is not atleast 8 characters, send a message 'Password must be atleast 8 characters long'.
        return res.status(400).send({ message: 'Password must be atleast 8 characters long' });
    // If all needed requirements are achieved
    } else {
        let newUser = new User({
            firstName : req.body.firstName,
            lastName : req.body.lastName,
            email : req.body.email,
            mobileNo : req.body.mobileNo,
            password : bcrypt.hashSync(req.body.password, 10)
        })

        return newUser.save()
        // if all needed requirements are achieved, send a success message 'User registered successfully' and return the newly created user.
        .then((result) => res.status(201).send({
            message: 'User registered successfully',
            user: result
        }))
        .catch(error => errorHandler(error, req, res));
    }
};

/*
Function: User Login (Authentication)
Endpoint: /users/login
Method: POST
*/
module.exports.loginUser = (req, res) => {
  const { email, password } = req.body;

  // ✅ Check if email contains @ symbol
  if (!email || !email.includes('@')) {
    return res.status(400).send({ error: 'Invalid Email' });
  }

  // Find the user by their email
  User.findOne({ email })
    .then(user => {
      if (!user) {
        // ✅ Return specific error message when email not found
        return res.status(404).send({ error: 'No Email Found' });
      }

      // Compare the provided password with the stored hashed password
      const isPasswordCorrect = bcrypt.compareSync(password, user.password);

      if (isPasswordCorrect) {
        // If passwords match, create an access token
        const accessToken = auth.createAccessToken(user);
        res.status(200).send({ access: accessToken });
      } else {
        res.status(401).send({ error: 'Email and password do not match' });
      }
    })
    .catch(error => errorHandler(error, req, res));
};



/*
Function: Retrieve User Details
Endpoint: /users/details
Method: GET
Access: Authenticated User
*/
// Note: This route requires a middleware to verify the JWT. The user's info is decoded from the token.
module.exports.getUserDetails = (req, res) => {
    // The user's information is attached to the `req.user` object by the authentication middleware
    const userId = req.user.id;

    User.findById(userId)
    .then(user => {
        if (!user) {
            return res.status(404).send({ error: 'User not found' });
        }
        // It's good practice to not send the password, even if it's hashed.
        user.password = undefined; 
        res.status(200).send({ user });
    })
    .catch(error => errorHandler(error, req, res));
};



/*
Function: Update User as Admin
Endpoint: /users/:id/set-as-admin
Method: PATCH
Access: Admin-Only
*/
// Note: This route requires both authentication and admin authorization middlewares.
module.exports.setUserAsAdmin = (req, res) => {
    const userIdToUpdate = req.params.id;

    // Validate ObjectId first to avoid CastError
    if (!userIdToUpdate.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).send({
            error: "Failed in Find",
            details: {
                stringValue: `"${userIdToUpdate}"`,
                valueType: "string",
                kind: "ObjectId",
                value: userIdToUpdate,
                path: "_id",
                reason: {},
                name: "CastError",
                message: `Cast to ObjectId failed for value "${userIdToUpdate}" (type string) at path "_id" for model "User"`
            }
        });
    }

    // The update to be applied
    const update = { isAdmin: true };

    User.findByIdAndUpdate(userIdToUpdate, update, { new: true })
    .then(updatedUser => {
        if (!updatedUser) {
            return res.status(404).send({ error: 'User not found' });
        }
        res.status(200).send({ 
            message: 'User updated to admin successfully', 
            user: updatedUser 
        });
    })
    .catch(error => errorHandler(error, req, res));
};


/*
Function: Update Password
Endpoint: /users/update-password
Method: PATCH
Access: Authenticated User
*/
// Note: This route requires an authentication middleware.
module.exports.updatePassword = (req, res) => {
    const userId = req.user.id; // Get user ID from the decoded token
    const { newPassword } = req.body;

    // Hash the new password
    const hashedPassword = bcrypt.hashSync(newPassword, 10);

    // Find the user by ID and update their password
    User.findByIdAndUpdate(userId, { password: hashedPassword })
    .then(user => {
        if (!user) {
            return res.status(404).send({ error: 'User not found' });
        }
        res.status(200).send({ message: 'Password reset successfully' });
    })
    .catch(error => errorHandler(error, req, res));
};