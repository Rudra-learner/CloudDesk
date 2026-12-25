const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');
const { authLimiter } = require('../middleware/rateLimitMiddleware');
const {
  registerValidator,
  loginValidator,
  updateProfileValidator,
  changePasswordValidator,
} = require('../validators/authValidators');

const router = express.Router();

router.post('/register', authLimiter, registerValidator, validateRequest, authController.register);
router.post('/login', authLimiter, loginValidator, validateRequest, authController.login);

router.use(protect);

router.get('/me', authController.getMe);
router.patch('/profile', updateProfileValidator, validateRequest, authController.updateProfile);
router.patch('/password', changePasswordValidator, validateRequest, authController.changePassword);

module.exports = router;
