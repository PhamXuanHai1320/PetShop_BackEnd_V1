import express from 'express';
import { addToCart, deleteProductInCart } from '../controllers/cartController.js';
import auth from '../middlewares/auth.js';
import checkRole from '../middlewares/role.js';

const router = express.Router();

router.post('/add', auth, checkRole('user'), addToCart);
router.delete('/:id', auth, checkRole('user'), deleteProductInCart);

export default router;
