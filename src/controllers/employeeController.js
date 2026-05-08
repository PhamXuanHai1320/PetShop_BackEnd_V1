import Employee from "../models/Employee.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

// Lấy tất cả danh sách các nhân viên
export const getAllEmployee = async (req, res) => {
    try {
        // Lấy các tham số phân trang từ request query
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit); 
        const skip = (page - 1) * limit; 

        // Lấy danh sách nhân viên theo phân trang và populate thông tin user
        const employees = await Employee.find()
            .populate('user', 'name sdt email')
            .skip(skip)
            .limit(limit);
        
        // Đếm tổng số nhân viên để tính tổng số trang
        const total = await Employee.countDocuments();
        
        // Gộp thông tin từ Employee và User thành mảng object
        const employeesData = employees.map(employee => ({
            employeeId: employee._id,
            salary: employee.salary,
            name: employee.user.name,
            sdt: employee.user.sdt,
            email: employee.user.email,
            createdAt: employee.createdAt,
        }));
        
        res.status(200).json({
            employees: employeesData, 
            total,  
            page, 
            pages: Math.ceil(total / limit), 
        });
    } catch (error) {
        res.status(400).json({ 
            message: 'Error fetching employees', 
            error: error.message 
        });
    }
};

// Lấy nhân viên theo ID
export const getEmployeeById = async ( req, res) =>{
    try {
        const { id } = req.params;
        const employee = await Employee.findById(id)
            .populate('user', 'name sdt email');
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }
        // Gộp thông tin từ Employee và User thành một object
        const employeeData = {
            employeeId: employee._id,
            salary: employee.salary,
            name: employee.user.name,
            sdt: employee.user.sdt,
            email: employee.user.email,
            createdAt: employee.createdAt,
        };
        res.json(employeeData);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}
// Thêm nhân viên
export const addEmployee = async (req, res) => {
    try {
        const { name, sdt , email, password, salary } = req.body;
 
        // Tạo user
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({
            name,
            sdt,
            email,
            password: hashedPassword,
            role: "admin",
        });
        await user.save();

        // Tạo Employee
        const employee = new Employee({
            user: user._id,
            salary,
        });
        await employee.save();
        res.status(201).json({ message: 'User registered' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
// 
export const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params; // id của Employee
        const { name, sdt, email, password, salary } = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);

        const employee = await Employee.findById(id);
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }

        // Cập nhật thông tin Employee
        employee.salary = salary;
        await employee.save();

        // Cập nhật thông tin User liên quan
        const user = await User.findById(employee.user);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        user.email = email;
        user.password = hashedPassword;
        user.name = name;
        user.sdt = sdt;
        await user.save();

        res.json({ message: 'Employee updated', employee });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params; // id của Employee
        const employee = await Employee.findById(id);
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }

        // Xóa User liên quan
        await User.findByIdAndDelete(employee.user);
        await Employee.findByIdAndDelete(id);

        res.json({ message: 'Employee deleted' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};