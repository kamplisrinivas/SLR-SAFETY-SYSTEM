const prisma = require('../../../config/db');

const escalateOverdueCAPAs = async () => {
  const now = new Date();

  const overdue = await prisma.cAPA.findMany({
    where: {
      dueDate: { lt: now },
      status: { notIn: ["CLOSED", "VERIFIED"] }
    }
  });

  for (const capa of overdue) {
    await prisma.cAPA.update({
      where: { id: capa.id },
      data: {
        status: "IN_PROGRESS",
        verificationNote: "AUTO-ESCALATED due to overdue"
      }
    });

    console.log(`Escalated CAPA: ${capa.capaNumber}`);
  }
};

module.exports = { escalateOverdueCAPAs };