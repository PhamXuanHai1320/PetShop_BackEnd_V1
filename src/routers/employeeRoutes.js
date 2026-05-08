import express from 'express';
import { getAllEmployee, getEmployeeById, addEmployee, updateEmployee, deleteEmployee } from '../controllers/employeeController.js'
import {getDashboardStats}  from '../controllers/authController.js'
import auth from '../middlewares/auth.js';
import checkRole from '../middlewares/role.js';

const router = express.Router();

// Routes yêu cầu xác thực và quyền admin
router.get('/',auth, checkRole('admin'), getAllEmployee);
router.get('/:id',auth, checkRole('admin'), getEmployeeById);
router.post('/',auth, checkRole('admin'),  addEmployee);
router.put('/:id', auth, checkRole('admin'), updateEmployee);
router.delete('/:id', auth, checkRole('admin'), deleteEmployee);
router.get('/dashboard/stats', auth, checkRole('admin'), getDashboardStats );

export default router;