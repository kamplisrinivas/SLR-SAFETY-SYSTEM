const prisma = require('../../config/db');

const logCAPAHistory = async ({
  capaId,
  action,
  fromStatus,
  toStatus,
  comment,
  userId
}) => {

  return prisma.cAPAHistory.create({
    data: {
      capaId,
      action,
      fromStatus,
      toStatus,
      comment,
      changedById: String(userId)
    }
  });
};

module.exports = {
  logCAPAHistory
};