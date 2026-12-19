import express from 'express';
import { searchDrugs, getDrugById, DRUGS_DATABASE } from '../services/drugDatabase.js';

const router = express.Router();

/**
 * GET /api/drugs
 * Search or list all cataloged medications
 */
router.get('/', (req, res) => {
  try {
    const { q, category } = req.query;
    let results = DRUGS_DATABASE;

    if (q) {
      results = searchDrugs(q);
    }

    if (category) {
      results = results.filter(d => d.category.toLowerCase().includes(category.toLowerCase()));
    }

    res.json({
      success: true,
      count: results.length,
      drugs: results
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/drugs/:id
 * Retrieve specific drug details
 */
router.get('/:id', (req, res) => {
  try {
    const drug = getDrugById(req.params.id);
    if (!drug) {
      return res.status(404).json({ success: false, error: 'Drug not found in database.' });
    }
    res.json({ success: true, drug });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
