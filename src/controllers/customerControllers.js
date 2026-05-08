import Customer from "../models/Customer.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";


// Lay thong tin khach hang
export const getInfoCustomer = async (req, res) => {
    try {
        const userId = req.user.userId;
        
        // Populate cả user và cart.productId để lấy thông tin sản phẩm
        const customer = await Customer.findOne({user: userId})
            .populate('user', 'name sdt email')
            .populate('cart.productId', 'name sellingPrice category imageUrl description');
        
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found', userId });
        }
        
        // Tạo cart data với thông tin sản phẩm đầy đủ
        const cartWithProductInfo = customer.cart.map(item => ({
            productId: item.productId._id,
            name: item.productId.name,
            price: item.productId.sellingPrice,
            category: item.productId.category,
            imageUrl: item.productId.imageUrl,
            description: item.productId.description,
            aMount: item.aMount,
            totalPrice: item.aMount * item.productId.sellingPrice
        }));
        
        const customerData = {
            customerId: customer._id,
            name: customer.user.name,
            sdt: customer.user.sdt,
            email: customer.user.email,
            cart: cartWithProductInfo,
            cartTotal: cartWithProductInfo.reduce((total, item) => total + item.totalPrice, 0)
        };
        
        res.status(200).json({ 
            message: 'Customer info retrieved successfully',
            data: customerData
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error retrieving customer info',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
}
// Lấy tất cả danh sách các khach hang
export const getAllCustomer = async (req, res) => {
    try {
        // Lấy các tham số phân trang từ request query
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit);
        const skip = (page - 1) * limit;

        // Lấy danh sách khách hàng theo phân trang và populate thông tin user
        const customers = await Customer.find()
            .populate('user', 'name sdt email')
            .skip(skip)
            .limit(limit);
        
        // Đếm tổng số khách hàng để tính tổng số trang
        const total = await Customer.countDocuments();
        
        // Gộp thông tin từ Customer và User thành mảng object
        const customerData = customers.map(customer => ({
            customerId: customer._id,
            name: customer.user.name,
            sdt: customer.user.sdt,
            email: customer.user.email,
            createdAt: customer.createdAt,
        }));
        
        // Trả về kết quả với thông tin phân trang
        res.status(200).json({
            customers: customerData, 
            total, 
            page,
            pages: Math.ceil(total / limit),
        });
    } catch (error) {
        res.status(400).json({ 
            error: error.message 
        });
    }
};

// Lấy khach hang theo ID
export const getCustomerById = async ( req, res) =>{
    try {
        const { id } = req.params;
        const customer = await Customer.findById(id)
            .populate('user', 'name sdt email');
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        // Gộp thông tin từ Customer và User thành một object
        const customerData = {
            customerId: customer._id,
            name: customer.user.name,
            sdt: customer.user.sdt,
            email: customer.user.email,
            createdAt: customer.createdAt,
        };
        res.json(customerData);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}
// Xoa Khach hang
export const deleteCustomer = async (req, res) => {
    try {
        const { id } = req.params; // id của Customer
        const customer = await Customer.findById(id);
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }

        // Xóa User liên quan
        await User.findByIdAndDelete(customer.user);
        await Customer.findByIdAndDelete(id);

        res.json({ message: 'Customer deleted' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const updateCustomer = async (req, res) =>{
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId);

        if(!user){
            return res.status(404).json({ error: 'User not found' });
        }

        user.name = req.body.name;
        user.sdt = req.body.sdt;
        user.email = req.body.email;

        await user.save();

        res.json({ message: 'Customer updated' });
    } catch (error) {
        return res.status(400).json({ error: error.message });
    }
}

