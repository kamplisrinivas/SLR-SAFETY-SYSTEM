const prisma = require('../../config/db');

// ======================
// CREATE FINDING
// ======================
const createFinding = async (data) => {

    const finding = await prisma.auditFinding.create({

        data: {

            auditId: data.auditId,

            finding: data.finding,

            rootCause: data.rootCause,

            correctiveAction: data.correctiveAction,

            responsiblePerson: data.responsiblePerson,

            targetDate: data.targetDate
                ? new Date(data.targetDate)
                : null
        }
    });

    return finding;
};

// ======================
// GET ALL FINDINGS
// ======================
const getAllFindings = async () => {

    return prisma.auditFinding.findMany({

        include: {

            audit: {
                select: {
                    id: true,
                    auditNumber: true,
                    title: true,
                    department: true
                }
            }

        },

        orderBy: {
            createdAt: 'desc'
        }
    });
};

module.exports = {
    createFinding,
    getAllFindings
};