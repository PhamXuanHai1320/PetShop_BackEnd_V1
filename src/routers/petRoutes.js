import express from 'express';
import { getAllPets, getPetById, createPet, updatePet, deletePet, uploadPetImage, getPets } from '../controllers/petControllers.js'
import auth from '../middlewares/auth.js';
import checkRole from '../middlewares/role.js';
import upload from '../config/cloudinary.js';

const router = express.Router();

// Routes công khai - không cần xác thực
router.get('/', getAllPets);
router.get('/:id', getPetById);
router.get('/filter/pet',getPets);

// Routes yêu cầu xác thực và quyền admin
router.post('/', auth, checkRole('admin'), upload.single('image'), createPet);
router.put('/:id', auth, checkRole('admin'), upload.single('image'), updatePet);
router.delete('/:id', auth, checkRole('admin'), deletePet);

// Route riêng cho upload ảnh
router.post('/:id/upload-image', auth, checkRole('admin'), upload.single('image'), uploadPetImage);

export default router;