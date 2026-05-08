import Product from '../models/Product.js';
import Customer from '../models/Customer.js';
import mongoose from 'mongoose';
import Pet from '../models/Pet.js';

// Thêm comment cho sản phẩm
export const addComment = async (req, res) => {
  try {
    const { productId } = req.params;
    const { content, rating } = req.body;

    // if (rating < 1 || rating > 5) {
    // return res.status(400).json({ message: 'Rating phải từ 1 đến 5' });
  // }

    const userId = req.user.userId;
    const customer = await Customer.findOne({user: userId});
    if(!customer) return res.status(404).json({ error: 'Customer not found' });
    const customerId = customer._id;
    // Kiểm tra các trường bắt buộc
    if (!content || !rating) {
      return res.status(400).json({ 
        success: false, 
        message: 'Vui lòng cung cấp đầy đủ thông tin (customerId, content, rating)'
      });
    }

    // Kiểm tra sản phẩm có tồn tại không
    let product = await Product.findById(productId);
    if(!product){
      product = await Pet.findById(productId);
    }
    if (!product) {
      return res.status(404).json({
        message: 'Không tìm thấy sản phẩm'
      });
    }

    // Tạo comment mới và thêm vào mảng comments của sản phẩm
    const newComment = {
      customerId,
      content,
      rating: Number(rating)
    };

    product.comments.push(newComment);
    await product.save();

    res.status(201).json({
      message: 'Add Comment Successfully'
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
};

// Sửa comment cho sản phẩm
export const updateComment = async (req, res) => {
  try {
    const { productId, commentId } = req.params;
    const { content, rating } = req.body;

    // if (rating < 1 || rating > 5) {
    //   return res.status(400).json({ message: 'Rating phải từ 1 đến 5' });
    // }

    // Kiểm tra các trường cần thiết
    if (!content && rating === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp nội dung hoặc đánh giá để cập nhật'
      });
    }
    // Tìm Customer
    const userId = req.user.userId;
    const customer = await Customer.findOne({user: userId});
    if(!customer) return res.status(404).json({ error: 'Customer not found' });

    // Tìm sản phẩm
    let product = await Product.findById(productId);
    if(!product){
      product = await Pet.findById(productId);
    }
    if (!product) {
      return res.status(404).json({
        message: 'Không tìm thấy sản phẩm'
      });
    }

    // Tìm comment cần cập nhật
    const commentIndex = product.comments.findIndex(
      comment => comment._id.toString() === commentId
    );
    if (commentIndex === -1) {
      return res.status(404).json({
        message: 'Không tìm thấy bình luận'
      });
    }

    // Check xem có phải đó là người bình luận không
    if(product.comments[commentIndex].customerId.toString() !== customer._id.toString()){
        return res.status(404).json({
        message: 'Bạn không được phép sửa comment của người khác'
      });
    }

    // Cập nhật thông tin comment
    if (content) {
      product.comments[commentIndex].content = content;
    }
    
    if (rating !== undefined) {
      product.comments[commentIndex].rating = Number(rating);
    }

    await product.save();

    res.status(200).json({
      message: 'Update Comment Successfully',
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
}; 

// Xóa comment cho sản phẩm
export const deleteComment = async (req, res) => {
  try {
    const { productId, commentId } = req.params;

    // Tìm sản phẩm trước tiên
    let product = await Product.findById(productId);
    if(!product){
      product = await Pet.findById(productId);
    }
    if (!product) {
      return res.status(404).json({
        message: 'Không tìm thấy sản phẩm'
      });
    }

    // Tìm Customer từ user ID trong request
    const userId = req.user.userId;
    const customer = await Customer.findOne({user: userId});
    if(!customer) {
      return res.status(404).json({ 
        message: 'Không tìm thấy thông tin khách hàng' 
      });
    }

    // Tìm comment cần xóa
    const commentIndex = product.comments.findIndex(
      comment => comment._id.toString() === commentId
    );
    
    if (commentIndex === -1) {
      return res.status(404).json({
        message: 'Không tìm thấy bình luận'
      });
    }
    
    // Kiểm tra xem người dùng có quyền xóa comment này không
    if(product.comments[commentIndex].customerId.toString() !== customer._id.toString()){
      return res.status(403).json({ // 403 Forbidden thay vì 404 Not Found
        message: 'Bạn không được phép xóa bình luận của người khác'
      });
    }

    // Xóa comment khỏi mảng comments
    await product.constructor.findByIdAndUpdate(
      productId,
      { $pull: { comments: { _id: commentId } } }
    );

    res.status(200).json({
      message: 'Delete Comment Successfully'
    });
  } catch (error) {
    console.error('Lỗi khi xóa bình luận:', error);
    res.status(500).json({
      error: error.message
    });
  }
};

// Lấy tất cả bình luận của một sản phẩm
export const getProductComments = async (req, res) => {
  try {
    const { productId } = req.params;
    
    // Lấy các tham số phân trang từ request query
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 1000;

    // Tìm sản phẩm 
    let product = await Product.findById(productId)
      .populate({
        path: 'comments.customerId',
        model: 'Customer',
        select: 'user', 
        populate: {
          path: 'user', 
          model: 'User',
          select: 'name email'
        }
      });

    if(!product){
      product = await Pet.findById(productId)
      .populate({
        path: 'comments.customerId',
        model: 'Customer',
        select: 'user', 
        populate: {
          path: 'user', 
          model: 'User',
          select: 'name email'
        }
      });
    }
    if (!product) {
      return res.status(404).json({
        message: 'Không tìm thấy sản phẩm'
      });
    }

    // Format lại dữ liệu comments để trả về đúng định dạng yêu cầu
    const formattedComments = product.comments.map(comment => {
      return {
        _id: comment._id,
        content: comment.content,
        rating: comment.rating,
        nameUser: comment.customerId.user.name,
        email: comment.customerId.user.email,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt
      };
    });

    // Tính toán phân trang từ mảng đã format
    const total = formattedComments.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    // Cắt mảng theo phân trang
    const paginatedComments = formattedComments.slice(startIndex, endIndex);

    res.status(200).json({
      comments: paginatedComments,
      total,
      page,
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching comments',
      error: error.message
    });
  }
};