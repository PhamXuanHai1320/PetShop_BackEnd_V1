import Pet from "../models/Pet.js";
import Product from "../models/Product.js";

// Hàm tính điểm relevance
const calculateRelevanceScore = (text, searchTerm) => {
    const textLower = text.toLowerCase();
    const searchLower = searchTerm.toLowerCase();
    
    // Điểm cao nhất nếu match chính xác
    if (textLower === searchLower) return 100;
    
    // Điểm cao nếu bắt đầu bằng từ khóa
    if (textLower.startsWith(searchLower)) return 80;
    
    // Điểm trung bình nếu chứa từ khóa
    if (textLower.includes(searchLower)) return 60;
    
    // Điểm thấp cho các trường hợp khác
    return 40;
};

export const getSearchSuggestions = async (req, res) => {
    try {
        // SỬA: Dùng req.query thay vì req.body cho GET request
        const { query, limit = 8 } = req.query;
        
        // Kiểm tra input
        if (!query || query.trim().length < 1) {
            return res.status(200).json([]); // SỬA: Trả về 200 thay vì 400 cho empty query
        }

        const searchTerm = query.trim();
        const searchRegex = new RegExp(searchTerm, 'i');
        const limitNum = parseInt(limit);
        
        console.log('Searching for:', searchTerm); // Debug log
        
        // Tìm kiếm trong Pet collection
        const petPromise = Pet.find({
            $or: [
                { name: searchRegex }
            ],
            aMount: { $gt: 0 } // SỬA: Dùng aMount theo schema của bạn
        })
        .select('name imageUrl')
        .limit(Math.ceil(limitNum / 2))
        .lean();

        // Tìm kiếm trong Product collection  
        const productPromise = Product.find({
            $or: [
                { name: searchRegex }
            ],
            aMount: { $gt: 0 } // SỬA: Dùng aMount theo schema của bạn
        })
        .select('name imageUrl') // SỬA: Sửa imageUr thành imageUrl
        .limit(Math.ceil(limitNum / 2))
        .lean();

        // Thực hiện song song 2 query
        const [petResults, productResults] = await Promise.all([petPromise, productPromise]);
        
        console.log('Pet results:', petResults); // Debug log
        console.log('Product results:', productResults); // Debug log

        // Format kết quả Pet
        const formattedPets = petResults.map(pet => ({
            id: pet._id,
            name: pet.name,
            imageUrl: pet.imageUrl,
            type: 'pet',
            displayText: pet.name,
            // Tính điểm relevance để sort
            relevanceScore: calculateRelevanceScore(pet.name, searchTerm)
        }));

        // Format kết quả Product
        const formattedProducts = productResults.map(product => ({
            id: product._id,
            name: product.name,
            imageUrl: product.imageUrl,
            type: 'product',
            displayText: product.name,
            // Tính điểm relevance để sort
            relevanceScore: calculateRelevanceScore(product.name, searchTerm)
        }));

        // Kết hợp và sắp xếp theo độ liên quan
        const allResults = [...formattedPets, ...formattedProducts]
            .sort((a, b) => {
                // Ưu tiên kết quả có tên bắt đầu bằng từ khóa
                const aStartsWith = a.name.toLowerCase().startsWith(searchTerm.toLowerCase());
                const bStartsWith = b.name.toLowerCase().startsWith(searchTerm.toLowerCase());
                
                if (aStartsWith && !bStartsWith) return -1;
                if (!aStartsWith && bStartsWith) return 1;
                
                // Nếu cùng loại thì sort theo relevance score
                return b.relevanceScore - a.relevanceScore;
            })
            .slice(0, limitNum);

        console.log('Final results:', allResults); // Debug log
        res.status(200).json(allResults);

    } catch (error) {
        console.error('Search suggestions error:', error);
        res.status(500).json({ 
            error: 'Có lỗi xảy ra khi tìm kiếm',
            message: error.message 
        });
    }
};