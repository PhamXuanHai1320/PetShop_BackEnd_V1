import Pet from '../models/Pet.js';
import cloudinary from 'cloudinary';

// Lấy tất cả thú cưng
export const getAllPets = async (req, res) => {
    try {
        // Lấy các tham số từ query
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const { gender, color, size } = req.query;

        // Tạo object filters
        const filters = {};
        if (gender && gender !== '') filters.gender = gender;
        if (color && color !== '') filters.color = color;
        if (size && size !== '') filters.size = size;

        // Tính skip cho phân trang
        const skip = (page - 1) * limit;

        // Đếm tổng số documents phù hợp với filters
        const total = await Pet.countDocuments(filters);

        // Lấy dữ liệu với filters và phân trang
        const pets = await Pet.find(filters)
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 }); // Sắp xếp theo thời gian tạo mới nhất

        // Tính tổng số trang
        const totalPages = Math.ceil(total / limit);

        res.status(200).json({
            pets,
            total,
            page,
            totalPages,
            limit,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Lỗi server khi lấy danh sách thú cưng', 
            error: error.message 
        });
    }
};
// Lấy thông tin một thú cưng theo ID
export const getPetById = async (req, res) => {
    try {
        const pet = await Pet.findById(req.params.id);
        if (!pet) {
            return res.status(404).json({ error: 'Pet not found' });
        }
        res.status(200).json({
            pet: pet
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Thêm thú cưng mới (yêu cầu quyền admin)
export const createPet = async (req, res) => {
    try {
        const { name, aMount, importPrice, sellingPrice, age, gender, color, size, description } = req.body;
        
        // Thông tin ảnh từ multer/cloudinary
        let imageUrl = req.file.path;
        let imagePublicId = req.file.filename;
        
        const newPet = new Pet({
            name,
            aMount,
            importPrice,
            sellingPrice,
            gender,
            color,
            size,
            age,
            description,
            imageUrl,
            imagePublicId
        });
        
        const savedPet = await newPet.save();
        res.status(201).json(savedPet);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Cập nhật thông tin thú cưng (yêu cầu quyền admin)
export const updatePet = async (req, res) => {
    try {
        const { name, aMount, importPrice, sellingPrice, gender, age, color, size, description } = req.body;
        
        // Lấy thông tin pet hiện tại
        const pet = await Pet.findById(req.params.id);
        if (!pet) {
            return res.status(404).json({ error: 'Pet not found' });
        }

        if(name != null) pet.name = name;
        if(aMount != null) pet.aMount = aMount;
        if(importPrice != null) pet.importPrice = importPrice;
        if(sellingPrice != null) pet.sellingPrice = sellingPrice;
        if(gender != null) pet.gender = gender;
        if(color != null) pet.color = color;
        if(size != null) pet.size = size;
        if(age != null) pet.age = age;
        if(description != null) pet.description = description;
        
        // Nếu có file ảnh mới được tải lên
        if (req.file) {
            // Xóa ảnh cũ trên Cloudinary nếu có
            if (pet.imagePublicId) {
                await cloudinary.v2.uploader.destroy(pet.imagePublicId);
            }
            
            // Cập nhật với ảnh mới
            pet.imageUrl = req.file.path;
            pet.imagePublicId = req.file.filename;
        }
        
        await pet.save();
        
        res.status(200).json(pet);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Xóa thú cưng
export const deletePet = async (req, res) => {
    try {
        const pet = await Pet.findById(req.params.id);
        
        if (!pet) {
            return res.status(404).json({ error: 'Pet not found' });
        }
        
        // Xóa ảnh trên Cloudinary nếu có
        if (pet.imagePublicId) {
            await cloudinary.v2.uploader.destroy(pet.imagePublicId);
        }
        
        // Xóa dữ liệu pet
        await Pet.findByIdAndDelete(req.params.id);
        
        res.status(200).json({ message: 'Pet deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Upload ảnh cho pet
export const uploadPetImage = async (req, res) => {
    try {
        const petId = req.params.id;
        
        // Kiểm tra pet tồn tại
        const pet = await Pet.findById(petId);
        if (!pet) {
            return res.status(404).json({ error: 'Pet not found' });
        }
        
        // Kiểm tra có file được upload
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }
        
        // Xóa ảnh cũ nếu có
        if (pet.imagePublicId) {
            await cloudinary.v2.uploader.destroy(pet.imagePublicId);
        }
        
        // Cập nhật thông tin ảnh mới
        pet.imageUrl = req.file.path;
        pet.imagePublicId = req.file.filename;
        
        await pet.save();
        
        res.status(200).json({
            message: 'Image uploaded successfully',
            pet
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getPets = async (req, res) => {
    try {
        const { page = 1, limit = 10, gender, color, size } = req.query;

        const filters = {};
        if (gender) filters.gender = gender;
        if (color) filters.color = color;
        if (size) filters.size = size;

        const total = await Pet.countDocuments(filters);
        const pets = await Pet.find(filters)
            .skip((page - 1) * limit)
            .limit(Number(limit));

        res.json({
            pets,
            total,
            totalPages: Math.ceil(total / limit)
        });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error });
    }
};