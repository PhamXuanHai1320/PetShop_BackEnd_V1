import mongoose from 'mongoose';

const petSchema = new mongoose.Schema({
    name: { type: String, required: true },
    aMount: {type: Number, required: true },
    importPrice: { type: Number },
    sellingPrice: { type: Number, required: true },
    gender: { type: String, required: true },
    color: { type: String, required: true },
    size: { type: String, required: true },
    age: { type: Number, required: true },
    description: { type: String },
    imageUrl: { type: String, required:true }, //  trường lưu URL ảnh
    imagePublicId: { type: String, required:true }, // Lưu public_id của ảnh trên Cloudinary
    comments: [{
        customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
        content: {type: String, required: true},
        rating: {type: Number, required: true},
    }]
}, { timestamps: true, minimize: false });

export default mongoose.model('Pet', petSchema); 