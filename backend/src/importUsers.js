const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const DEFAULT_PASSWORD = "SLR@2026";
const DEFAULT_ROLE = "EMPLOYEE";

async function importUsers() {
    try {
        const employees = await prisma.employee.findMany({
            orderBy: {
                employeeId: "asc"
            }
        });

        console.log(`Employees found: ${employees.length}`);

        let created = 0;
        let skipped = 0;

        const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

        for (const employee of employees) {

            // User.email is required and unique
            if (!employee.companyEmail) {
                console.log(
                    `SKIP Employee ${employee.employeeId} - ${employee.name}: no company email`
                );
                skipped++;
                continue;
            }

            const employeeId = employee.employeeId.trim();
            const email = employee.companyEmail.trim().toLowerCase();

            // Check employeeId
            const existingByEmployeeId = await prisma.user.findFirst({
                where: {
                    employeeId
                }
            });

            if (existingByEmployeeId) {
                console.log(
                    `SKIP ${employeeId} - ${employee.name}: User already exists`
                );
                skipped++;
                continue;
            }

            // Check email
            const existingByEmail = await prisma.user.findUnique({
                where: {
                    email
                }
            });

            if (existingByEmail) {
                console.log(
                    `SKIP ${employeeId} - ${employee.name}: email already exists`
                );
                skipped++;
                continue;
            }

            const user = await prisma.user.create({
                data: {
                    employeeId,
                    name: employee.name,
                    email,
                    password: hashedPassword,
                    role: DEFAULT_ROLE,

                    departmentId: employee.departmentId,

                    mustChangePassword: true,
                    isActive: true
                }
            });

            console.log(
                `CREATED: ${user.employeeId} - ${user.name} - ${user.email}`
            );

            created++;
        }

        console.log("");
        console.log("================================");
        console.log("USER IMPORT COMPLETE");
        console.log("================================");
        console.log(`Created : ${created}`);
        console.log(`Skipped : ${skipped}`);
        console.log(`Default password: ${DEFAULT_PASSWORD}`);
        console.log("================================");

    } catch (error) {

        console.error("❌ User import failed:");
        console.error(error);

    } finally {

        await prisma.$disconnect();

    }
}

importUsers();
