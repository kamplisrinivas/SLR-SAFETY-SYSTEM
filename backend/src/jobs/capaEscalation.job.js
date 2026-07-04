const cron = require('node-cron');
const { escalateOverdueCAPAs } = require('../modules/capa/escalation.service');

// Runs every hour
cron.schedule('0 * * * *', async () => {
  console.log("🔥 Running CAPA escalation job...");
  await escalateOverdueCAPAs();
});