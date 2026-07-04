const prisma = require('../../config/db');

const createFinding = async (data) => {

    const finding = await prisma.auditFinding.create({
        data: {
            auditId: data.auditId,
            finding: data.finding,
            rootCause: data.rootCause || null,
            correctiveAction: data.correctiveAction || null,
            responsiblePerson: data.responsiblePerson || null,
            targetDate: data.targetDate ? new Date(data.targetDate) : null,
            status: 'OPEN'
        }
    });

    return finding;
};

module.exports = { createFinding };