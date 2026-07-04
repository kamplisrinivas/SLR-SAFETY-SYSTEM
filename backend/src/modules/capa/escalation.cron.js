const cron = require('node-cron');

const {
  escalateOverdueCAPAs
} = require('./escalation.service');

cron.schedule(
  '0 * * * *',
  async () => {

    console.log(
      'Running CAPA escalation job...'
    );

    await escalateOverdueCAPAs();
  }
);