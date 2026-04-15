const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

router.get('/', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = dbState === 1 ? 'connected' : 'disconnected';
  const isReady = dbState === 1;

  res.status(isReady ? 200 : 503).json({
    status: isReady ? 'healthy' : 'degraded'
  });
});

module.exports = router;