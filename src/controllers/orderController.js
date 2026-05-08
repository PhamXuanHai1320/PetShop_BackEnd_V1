import Customer from "../models/Customer.js";
import Product from "../models/Product.js";
import Pet from "../models/Pet.js";
import Order from "../models/Order.js";

// Lay toan bo thong tin order
export const GetAllOrders = async (req, res) => {
    try {
        // Lấy các tham số phân trang từ request query
        const page = parseInt(req.query.page) || 1; 
        const limit = parseInt(req.query.limit); 
        const skip = (page - 1) * limit;

        // Lấy danh sách đơn hàng theo phân trang
        const orders = await Order.find().skip(skip).limit(limit);
        
        // Đếm tổng số đơn hàng để tính tổng số trang
        const total = await Order.countDocuments();
        
        res.status(200).json({
            orders, 
            total,  
            page,  
            pages: Math.ceil(total / limit), 
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Error fetching orders', 
            error: error.message 
        });
    }
};
// Lấy thông tin order theo ID
export const GetOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        const dataProduct = [];

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        for (const item of order.details) {
            let product = await Product.findById(item.productId); // ✅ thêm await

            if (product) {
                dataProduct.push({
                    name: product.name,
                    aMount: item.aMount,
                    price: Number(item.aMount)*Number(product.sellingPrice),
                    color: product.color || ""
                });
            } else {
                product = await Pet.findById(item.productId); // ✅ thêm await
                if (product) {
                    dataProduct.push({
                        name: product.name,
                        aMount: item.aMount,
                        price: Number(item.aMount)*Number(product.sellingPrice),
                        color: product.color,
                        gender: product.gender
                    });
                }
            }
        }

        const dataOrder = {
            customerId: order.customerId,
            name: order.name,
            email: order.email,
            sdt: order.sdt,
            address: order.address,
            status: order.status,
            totalAmount: order.totalAmount,
            details: dataProduct,
        };

        res.status(200).json(dataOrder);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// Lay toan bo order cua khach hang
export const GetOrderByCustomer = async (req, res) => {
    try {
        const userId = req.user.userId;
        const customer = await Customer.findOne({user: userId});
        if(!customer) return res.status(404).json({ error: 'Customer not found' });
        const customerId = customer._id;

        const orders = await Order.find({customerId: customerId});
        if (orders.length == 0) {
            return res.send(`Khong co don hang nao`);
        }
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
// Dat hang truc tiep
export const OrderDirect = async (req, res) =>{
    const userId = req.user.userId;
    const orderData = req.body;
    const productId = req.params.id;

    let product;
    product = await Product.findById(productId);
    if (!product) {
        product = await Pet.findById(productId);
    }
    if (!product) {
        return res.status(404).json({ error: `Sản phẩm với ID ${productId} không tồn tại` });
    }
    if (orderData.aMount > product.aMount) {
        return res.status(404).json({ error: `Số lượng đặt sản phẩm ${product.name} vượt quá giới hạn` });
    }
    try {
        const customer = await Customer.findOne({user:userId});
        if (!customer) return res.status(404).json({ error: 'Customer not found' });
        const customerId = customer._id;

        const price = Number(product.sellingPrice);
        const totalAmount = price*Number(orderData.aMount);

        const newOrder = new Order({
            customerId: customerId,
            name: orderData.name,
            sdt: orderData.sdt,
            email: orderData.email,
            address: orderData.address,
            note: orderData.note,
            status: "pending",
            totalAmount: totalAmount,
            details: [
                {
                    productId: productId,
                    aMount: orderData.aMount,
                    price: price,
                }
            ]
        });

        const savedOrder = await newOrder.save();

        product.aMount = Number(product.aMount) - Number(orderData.aMount);
        await product.save();

        res.status(201).json({
            message: 'Order created successfully',
            order: savedOrder
        });
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
}
// Dat hang trong Cart
export const OrderInCart = async (req, res) =>{
    const userId = req.user.userId;
    const orderData = req.body;
    const customer = await Customer.findOne({user:userId});
    let totalAmount = 0;
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    for (const element of customer.cart) {
        const productId = element.productId;
        totalAmount += element.price;
        let product;
        // Tìm sản phẩm trong Product hoặc Pet
        product = await Product.findById(productId);
        // Kiểm tra nếu sản phẩm không tồn tại
        if (!product) {
            return res.status(404).json({ error: `Sản phẩm với ID ${productId} không tồn tại` });
        }
        // Kiểm tra số lượng
        if (element.aMount > product.aMount) {
            return res.status(404).json({ error: `Số lượng đặt sản phẩm ${product.name} vượt quá giới hạn` });
        }
    }

    try {
        const newOrder = new Order({
            customerId: customer._id,
            name: orderData.name,
            sdt: orderData.sdt,
            email: orderData.email,
            address: orderData.address,
            note: orderData.note,
            status: "pending",
            totalAmount: totalAmount,
            details: customer.cart,
        });

        const savedOrder = await newOrder.save();

        for (const element of customer.cart) {
            const productId = element.productId;
            let product;
            // Tìm sản phẩm trong Product hoặc Pet
            product = await Product.findById(productId);
            if (!product) {
                product = await Pet.findById(productId);
            } 
            
            product.aMount = Number(product.aMount) - Number(element.aMount);
            await product.save();
        }
        // Trả về phản hồi thành công
        res.status(201).json({
            message: 'Order successfully',
            order: savedOrder
        });
        customer.cart = [];
        await customer.save();
    } catch (error) {
        res.status(500).json({
            message: 'Error creating order',
            error: error.message
        });
    }
}
// update status

export const UpdateStatus = async (req, res) =>{
    const orderId = req.params.id;
    const {status} = req.body;

    try {
        const order = await Order.findById(orderId);
        if(!order) res.status(404).json({ error: 'Order not found' });

        order.status = status;

        await order.save();

        res.status(200).json({
            message: "Order successfully"
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error creating order',
            error: error.message
        });
    }
}
