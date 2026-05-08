import Product from '../models/Product.js';
import cloudinary from 'cloudinary';

// Lấy tất cả thú cưng
export const getAllProducts = async (req, res) => {
    try {
        // Lấy các tham số phân trang từ request query
        const page = parseInt(req.query.page) || 1; 
        const limit = parseInt(req.query.limit);
        const skip = (page - 1) * limit;

        // Lấy danh sách sản phẩm theo phân trang
        const products = await Product.find().skip(skip).limit(limit);
        
        // Đếm tổng số sản phẩm để tính tổng số trang
        const total = await Product.countDocuments();
        
        res.status(200).json({
            products, 
            total,
            page, 
            pages: Math.ceil(total / limit),
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Error fetching products', 
            error: error.message 
        });
    }
};

// Lấy thông tin một thú cưng theo ID
export const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.status(200).json({
            product : product
        }
        );
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Thêm thú cưng mới (yêu cầu quyền admin)
export const createProduct = async (req, res) => {
    try {
        const { name, aMount, color, importPrice, sellingPrice, description, category } = req.body;
        
        // Thông tin ảnh từ multer/cloudinary
        let imageUrl = req.file.path;
        let imagePublicId = req.file.filename;
        
        const newProduct = new Product({
            name,
            aMount,
            color,
            importPrice,
            sellingPrice,
            description,
            category,
            imageUrl,
            imagePublicId
        });
        
        const savedProduct = await newProduct.save();
        res.status(201).json(savedProduct);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Cập nhật thông tin thú cưng (yêu cầu quyền admin)
export const updateProduct = async (req, res) => {
    try {
        const { name, aMount, color, importPrice, sellingPrice,  description, category } = req.body;
        
        // Lấy thông tin Product hiện tại
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        // Thông tin cập nhật
        const updateData = {
            name,
            aMount,
            importPrice,
            sellingPrice,
            description,
            category,
        };

        if(name != null) product.name= name;
        if(aMount != null) product.aMount = aMount;
        if(color != null) product.color= color;
        if(name != null) product.importPrice= importPrice;
        if(name != null) product.sellingPrice= sellingPrice;
        if(name != null) product.description= description;
        if(name != category) product.category= category;
        
        // Nếu có file ảnh mới được tải lên
        if (req.file) {
            // Xóa ảnh cũ trên Cloudinary nếu có
            if (product.imagePublicId) {
                await cloudinary.v2.uploader.destroy(product.imagePublicId);
            }
            
            // Cập nhật với ảnh mới
            product.imageUrl = req.file.path;
            product.imagePublicId = req.file.filename;
        }
        
        await product.save();
        
        res.status(200).json(product);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Xóa thú cưng
export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        // Xóa ảnh trên Cloudinary nếu có
        if (product.imagePublicId) {
            await cloudinary.v2.uploader.destroy(product.imagePublicId);
        }
        
        // Xóa dữ liệu product
        await Product.findByIdAndDelete(req.params.id);
        
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Upload ảnh cho product
export const uploadProductImage = async (req, res) => {
    try {
        const productId = req.params.id;
        
        // Kiểm tra product tồn tại
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        // Kiểm tra có file được upload
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }
        
        // Xóa ảnh cũ nếu có
        if (product.imagePublicId) {
            await cloudinary.v2.uploader.destroy(product.imagePublicId);
        }
        
        // Cập nhật thông tin ảnh mới
        product.imageUrl = req.file.path;
        product.imagePublicId = req.file.filename;
        
        await product.save();
        
        res.status(200).json({
            message: 'Image uploaded successfully',
            product
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// category
// controllers/ProductController.js
export const getProducts = async (req, res) => {
    try {
        const { page = 1, limit = 10, category } = req.query;

        const query = {};
        if (category) {
            query.category = category;
        }

        const products = await Product.find(query)
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        res.json({ products });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

