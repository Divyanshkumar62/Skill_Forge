import express from "express";
import rateLimit from "express-rate-limit";
import {
  loginUser,
  registerUser,
  getMe,
  updateProfile,
  changePassword,
} from "../controllers/auth.controller";
import { protect } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validation.middleware";
import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
} from "../validators/auth.validator";

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Too many authentication attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', authLimiter, validate({ body: registerSchema }), registerUser);
router.post('/login', authLimiter, validate({ body: loginSchema }), loginUser);
router.get('/me', protect, getMe);
router.put(
  '/profile',
  protect,
  validate({ body: updateProfileSchema }),
  updateProfile
);
router.put(
  '/password',
  protect,
  validate({ body: changePasswordSchema }),
  changePassword
);

export default router;
