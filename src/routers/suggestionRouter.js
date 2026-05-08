import express from 'express';
import { getSearchSuggestions } from '../controllers/SuggestionController.js';

const router = express.Router();

// Route để lấy search suggestions
router.get('/suggestions', getSearchSuggestions);

export default router;