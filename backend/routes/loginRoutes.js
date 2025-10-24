const express = require('express');
const router = express.Router();

const { loginUser } = require('../controllers/loginController'); 
const signupController = require('../controllers/signupController');
const { getAllUsers, banUser, unbanUser } = require('../controllers/userController');

router.post('/signup', signupController.signup);
router.post('/login', loginUser);  

router.get('/', getAllUsers);
router.post('/ban/:id', banUser);
router.post('/unban/:id', unbanUser);

module.exports = router;
