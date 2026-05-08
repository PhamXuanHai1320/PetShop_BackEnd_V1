import express from 'express';
import { GetAllOrders, GetOrderById, GetOrderByCustomer, OrderInCart, UpdateStatus} from '../controllers/orderController.js';
import auth from '../middlewares/auth.js';
import checkRole from '../middlewares/role.js';

const router = express.Router();

router.post('/', auth, checkRole('user'), OrderInCart); 
router.get('/profile',auth, checkRole('user'),GetOrderByCustomer);
router.put('/updatestatus/:id', auth, checkRole('admin'),UpdateStatus);
router.get('/', auth, checkRole('admin'),GetAllOrders);
router.get('/:id', auth, checkRole('admin'),GetOrderById);

export default router;