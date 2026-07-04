const prisma = require('../../config/db');

const escalateOverdueCAPAs = async () => {

  const overdue = await prisma.cAPA.findMany({

    where: {
      dueDate: {
        lt: new Date()
      },

      status: {
        notIn: [
          'CLOSED',
          'VERIFIED'
        ]
      }
    }
  });

  for (const capa of overdue) {

    await prisma.cAPA.update({
      where: {
        id: capa.id
      },

      data: {
        status: 'OVERDUE'
      }
    });
  }

  console.log(
    `Escalated ${overdue.length} CAPAs`
  );
};

module.exports = {
  escalateOverdueCAPAs
};