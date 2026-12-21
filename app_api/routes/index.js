const express = require('express');
const router = express.Router();
const trips = require('../controllers/trips');
const authentication = require('../controllers/authentication');
const authenticateJWT = require('../middleware/authenticateJWT');

router.post('/register', authentication.register);
router.post('/login', authentication.login);

router.get('/trips', trips.tripsList);
router.get('/trips/:tripCode', trips.tripsFindByCode);
router.post('/trips', authenticateJWT, trips.tripsAdd);
router.put('/trips/:tripCode', authenticateJWT, trips.tripsUpdate);
router.delete('/trips/:tripCode', authenticateJWT, trips.tripsDelete);
router.use((req, res) => res.status(404).json({ message: 'API endpoint not found' }));

module.exports = router;
