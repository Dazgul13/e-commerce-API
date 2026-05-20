const jwt = require('jsonwebtoken');
require('dotenv').config();

// [SECTION] Token Creation
/*
Analogy: 
	Packs the gift and provide a lock with the secret code as the key
*/
module.exports.createAccessToken = (user) =>{

	const data = {
		id: user._id,
		email: user.email,
		isAdmin: user.isAdmin
	}
	
	return jwt.sign(data, process.env.JWT_SECRET_KEY, { expiresIn: '1d' });
}

// [SECTION] Token Verification


module.exports.verify = (req, res, next) => {
	console.log(req.headers.authorization);

	// req.headers.authorization - Contains sensitive data and especially our token
	let token = req.headers.authorization;

	if(typeof token === "undefined"){
		return res.send({ auth: "Failed. No Token"})
	}else{
		// console.log is only for demo purposes in real world we should NOT show the token
		console.log(token);
		token = token.slice(7, token.length);
		console.log(token);
		// [SECTION] Token Decryption
		/*
		Analogy: 
			Open the gift and get the content
		*/
		jwt.verify(token, process.env.JWT_SECRET_KEY, function(err, decodedToken){
			if(err){
				return res.status(403).send({
					auth: "Failed",
					message: err.message
				})
			}else{
				console.log("result from verifiy method");
				console.log(decodedToken);
				// Else, if our token is verified, then we will update the reqeust and add the user's decoded details
				req.user = decodedToken;

				
				next();
			}
		})
	}
}
// [SECTION] Verify Admin
// module.exports.verifyAdmin = (req, res, next) => {
// 	// Checks if the owner of the token is an admin.
//     if(req.user.isAdmin){
//         // If it is, move to the next middleware/controller using next() method.
//         next();
//     } else {
//         // Else, end the request-response cycle by sending the appropriate response and status code.
//         return res.status(403).send({
//             auth: "Failed",
//             message: "Access Forbidden" //refactored message
//         })
//     }

// }
module.exports.verifyAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).send({ message: "Unauthorized" });
  }
  if (!req.user.isAdmin) {
    return res.status(403).send({
      auth: "Failed",
      message: "Forbidden Access: Admin Access only"
    });
  }
  return next();
};
// [SECTION] Middleware to check if the user is authenticated
module.exports.isLoggedin = (req, res, next) => {
	if(req.user){
		next();
	}else{
		res.status(401).send();
	}
}