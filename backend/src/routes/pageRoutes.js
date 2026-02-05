const express = require('express');
const router = express.Router();
const pageController = require('../controllers/pageController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/folders', pageController.getFolders);
router.post('/folders', pageController.createFolder);
router.delete('/folders/:id', pageController.deleteFolder);

router.route('/')
  .get(pageController.getPages)
  .post(pageController.createPage);

router.route('/:id')
  .get(pageController.getPage)
  .put(pageController.updatePage)
  .delete(pageController.deletePage);

module.exports = router;