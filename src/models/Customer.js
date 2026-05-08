import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    cart:[
        {
            productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
            aMount: {type: Number, required:true},
            price: {type:Number, required:true},
        },
    ]
}, { timestamps: true });

export default mongoose.model('Customer', customerSchema); 