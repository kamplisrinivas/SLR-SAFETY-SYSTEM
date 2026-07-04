const prisma = require('../../config/db');

const generateAuditNumber = async () => {

    const count = await prisma.audit.count();

    return `AUD-${String(count + 1).padStart(5, '0')}`;
};

const createAudit = async (data, userId) => {

    const auditNumber = await generateAuditNumber();

    const audit = await prisma.audit.create({

        data: {

            auditNumber,

            nearMissId: data.nearMissId,

            title: data.title,

            description: data.description,

            auditDate: new Date(data.auditDate),

            targetDate: data.targetDate
                ? new Date(data.targetDate)
                : null,

            priority: data.priority,

            department: data.department,

            createdById: userId
        }
    });

    return audit;
};

const getAllAudits = async () => {

    return prisma.audit.findMany({

        include: {

            nearMiss: true,

            createdBy: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            },

            findings: true
        },

        orderBy: {
            createdAt: 'desc'
        }
    });
};

module.exports = {
    createAudit,
    getAllAudits
};