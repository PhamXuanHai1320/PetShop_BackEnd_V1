import User from '../models/User.js';
import Customer from '../models/Customer.js';
import Employee from '../models/Employee.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

export const register = async (req, res) => {
    try {
        const { name, sdt , email, password } = req.body;

        // Tạo user
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({
            name,
            sdt,
            email,
            password: hashedPassword,
            role: "user",
        });
        await user.save();

        // Tạo Customer
        const customer = new Customer({
            user: user._id,
        });
        await customer.save();
        res.status(201).json({ message: 'User registered' });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// Hàm login
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const token = jwt.sign(
            { userId: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        res.json({ token });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

export const check = (req, res) => {
    res.json({ user: req.user });
};

// Logout

export const logout = async (req, res) => {
  try {
    res.cookie('jwt', '', {
      httpOnly: true,
      expires: new Date(0),
      secure: process.env.NODE_ENV === 'production', 
      sameSite: 'strict'
    });

    return res.status(200).json({
      message: 'Đăng xuất thành công'
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Đã xảy ra lỗi khi đăng xuất',
      error: error.message
    });
  }
};


export const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Tổng số nhân viên
    const totalEmployees = await Employee.countDocuments();

    // Tổng số sản phẩm
    const totalProducts = await Product.countDocuments();

    // Tổng số đơn hàng đã hoàn thành trong tháng
    const totalOrdersThisMonth = await Order.countDocuments({
      createdAt: {
        $gte: startOfMonth,
        $lte: now
      },
      status: 'done' // Chỉ tính đơn hàng đã hoàn thành
    });

    // Doanh thu tháng hiện tại (chỉ tính đơn hàng done)
    const monthlyRevenueResult = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: startOfMonth,
            $lte: now
          },
          status: 'done' // Chỉ tính đơn hàng đã hoàn thành
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' }
        }
      }
    ]);

    // Doanh thu tổng (chỉ tính đơn hàng done)
    const totalRevenueResult = await Order.aggregate([
      {
        $match: {
          createdAt: { $lte: now },
          status: 'done' // Chỉ tính đơn hàng đã hoàn thành
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' }
        }
      }
    ]);

    const monthlyRevenue = monthlyRevenueResult[0]?.total || 0;
    const totalRevenue = totalRevenueResult[0]?.total || 0;

    res.status(200).json({
      success: true,
      data: {
        totalEmployees,
        totalProducts,
        totalOrdersThisMonth,
        monthlyRevenue,
        totalRevenue
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};