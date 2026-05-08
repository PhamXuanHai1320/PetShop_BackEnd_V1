import express from 'express';
import { getAllCustomer, getCustomerById,deleteCustomer, getInfoCustomer, updateCustomer } from '../controllers/customerControllers.js'
import auth from '../middlewares/auth.js';
import checkRole from '../middlewares/role.js';

const router = express.Router();

router.get('/profile', auth, checkRole("user"), getInfoCustomer);
router.put('/profile', auth, checkRole("user"),updateCustomer);
// Routes yêu cầu xác thực và quyền admin
router.get('/',auth, checkRole('admin'), getAllCustomer);
router.get('/:id',auth, checkRole('admin'), getCustomerById);
router.delete('/:id', auth, checkRole('admin'), deleteCustomer);

export default router;