import express from 'express';
import { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct, uploadProductImage, getProducts } from '../controllers/productController.js'
import { addComment, updateComment, deleteComment, getProductComments} from '../controllers/commentController.js';
import { OrderDirect } from '../controllers/orderController.js';
import auth from '../middlewares/auth.js';
import checkRole from '../middlewares/role.js';
import upload from '../config/cloudinary.js';

const router = express.Router();

// Routes công khai - không cần xác thực
router.get('/', getAllProducts);
router.get('/:id', getProductById);
router.get('/filter/category', getProducts);
router.get('/:productId/comments', getProductComments);
// User
router.post('/:id/order', auth, checkRole('user'), OrderDirect);
router.post('/:productId/comments',auth, checkRole('user'), addComment);
router.put('/:productId/comments/:commentId',auth, checkRole('user'), updateComment);   
router.delete('/:productId/comments/:commentId',auth, checkRole('user'), deleteComment);


// Routes yêu cầu xác thực và quyền admin
router.post('/', auth, checkRole('admin'), upload.single('image'), createProduct);
router.put('/:id', auth, checkRole('admin'), upload.single('image'), updateProduct);
router.delete('/:id', auth, checkRole('admin'), deleteProduct);

// Route riêng cho upload ảnh
router.post('/:id/upload-image', auth, checkRole('admin'), upload.single('image'), uploadProductImage);

export default router;