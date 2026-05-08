import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    name: {type:String, required:true},
    sdt: {type:String, required:true},
    email: {type:String, required:true},
    address: { type: String, required: true},
    note: {type:String},
    status: { type: String, required: true},
    totalAmount: {type: Number, required: true},
    details: [{
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        aMount: { type: Number, required: true },
        price: { type: Number, required: true },
    }],
}, { timestamps: true, minimize:false });
 
const Order = mongoose.model('Order', orderSchema);

export default Order;