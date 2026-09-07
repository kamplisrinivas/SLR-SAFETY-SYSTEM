const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function check() {
    try {
        const employees = await prisma.employee.findMany({
            select: {
                employeeId: true,
                name: true,
                companyEmail: true
            }
        });

        const users = await prisma.user.findMany({
            select: {
                employeeId: true,
                email: true
            }
        });

        const userIds = new Set(
            users
                .map(u => u.employeeId)
                .filter(Boolean)
        );

        const userEmails = new Set(
            users
                .map(u => u.email?.toLowerCase())
                .filter(Boolean)
        );

        const noEmail = employees.filter(
            e => !e.companyEmail
        );

        const existingId = employees.filter(
            e => e.employeeId && userIds.has(e.employeeId)
        );

        const existingEmail = employees.filter(
            e =>
                e.companyEmail &&
                userEmails.has(e.companyEmail.toLowerCase())
        );

        const potentialSkipped = employees.filter(
            e =>
                !e.companyEmail ||
                (e.employeeId && userIds.has(e.employeeId)) ||
                (e.companyEmail &&
                    userEmails.has(e.companyEmail.toLowerCase()))
        );

        console.log("");
        console.log("================================");
        console.log("EMPLOYEE / USER CHECK");
        console.log("================================");
        console.log(`Employees       : ${employees.length}`);
        console.log(`Users           : ${users.length}`);
        console.log(`No company email: ${noEmail.length}`);
        console.log(`Existing ID     : ${existingId.length}`);
        console.log(`Existing email  : ${existingEmail.length}`);
        console.log(`Potential skip  : ${potentialSkipped.length}`);
        console.log("================================");

    } catch (error) {
        console.error("ERROR:", error);
    } finally {
        await prisma.$disconnect();
    }
}

check();
