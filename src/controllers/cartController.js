import Customer from '../models/Customer.js';
import Product from '../models/Product.js';

// Them san pham vao gio hang
export const addToCart = async (req, res) => {
  const userId = req.user.userId;
  const { productId, aMount } = req.body;

  try {
    const customer = await Customer.findOne({ user: userId });
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    const product = await Product.findById(productId); // ✅ Thêm await

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const price = product.sellingPrice;

    const existing = customer.cart.find(item => item.productId.toString() === productId);

    if (existing) {
      existing.aMount = Number(existing.aMount) + Number(aMount);
      existing.price = Number(existing.price) + Number(price);
    } else {
      customer.cart.push({
        productId: productId,
        aMount,
        price,
      });
    }

    await customer.save();
    return res.json({ message: 'Sản phẩm đã được thêm vào giỏ', cart: customer.cart }); // ✅ thêm return
  } catch (err) {
    return res.status(500).json({ error: err.message }); // ✅ thêm return
  }
};

export const deleteProductInCart = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Find the customer - add await here
    const customer = await Customer.findOne({ user: userId });

    if (!customer) {
      return res.status(404).json({ message: "Không tìm thấy khách hàng" });
    }

    const productIndex = customer.cart.findIndex(
      item => item.productId.toString() == id
    );

    if (productIndex === -1) {
      return res.status(404).json({
        message: 'Không tìm thấy sản phẩm trong giỏ hàng'
      });
    }

    // Remove product from cart using the customer's _id, not productId
    await Customer.findByIdAndUpdate(
      customer._id,
      { $pull: { cart: { productId: id } } }
    );

    res.status(200).json({
      message: 'Xóa sản phẩm khỏi giỏ hàng thành công'
    });

  } catch (error) {
    console.error('Error deleting product from cart:', error);
    res.status(500).json({
      message: 'Lỗi server khi xóa sản phẩm khỏi giỏ hàng'
    });
  }
}
