import multer from 'multer';

export const storage  = multer.diskStorage({
    destination: 'utils/imageUpload',
    filename: (req, file, cb)=>{
        cb(null, file.fieldname+'_'+Date.now()+file.originalname)
    }
}) 