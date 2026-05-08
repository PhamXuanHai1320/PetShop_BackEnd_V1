import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    salary: { type: Number, required:true},
}, { timestamps: true });

export default mongoose.model('Employee', employeeSchema); 