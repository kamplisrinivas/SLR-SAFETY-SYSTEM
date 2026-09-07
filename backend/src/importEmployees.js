const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const results = [];

const filePath = path.join(__dirname, "employees.csv");

fs.createReadStream(filePath)
    .pipe(csv())
    .on("data", (data) => {
        results.push(data);
    })
    .on("end", async () => {

        try {

            console.log("");
            console.log("================================");
            console.log("EMPLOYEE + USER IMPORT");
            console.log("================================");
            console.log(`CSV rows: ${results.length}`);
            console.log("");

            const clean = (value) => {

                if (
                    !value ||
                    value.trim().toUpperCase() === "NULL"
                ) {
                    return null;
                }

                return value.trim();
            };

            const DEFAULT_PASSWORD = "SLR@2026";

            const hashedPassword = await bcrypt.hash(
                DEFAULT_PASSWORD,
                10
            );

            let employeeCreated = 0;
            let employeeSkipped = 0;

            let userCreated = 0;
            let userSkipped = 0;

            let generatedEmails = 0;

            /*
             * ==========================================
             * PROCESS EMPLOYEES
             * ==========================================
             */

            for (const e of results) {

                const employeeId = clean(e.EmployeeID);
                const name = clean(e.EmployeeName);
                const companyEmail = clean(e.CompanyEmail);
                const personalEmail = clean(e.PersonalEmail);
                const designation = clean(e.Designation);
                const departmentName = clean(e.Department);
                const superiorName = clean(e.SuperiorName);
                const hodName = clean(e.HODName);

                if (!employeeId || !name) {

                    console.log(
                        "Skipping invalid employee:",
                        e
                    );

                    employeeSkipped++;
                    continue;
                }

                /*
                 * ==========================================
                 * FIND DEPARTMENT
                 * ==========================================
                 */

                let departmentId = null;

                if (departmentName) {

                    const department =
                        await prisma.department.findUnique({
                            where: {
                                name: departmentName
                            }
                        });

                    if (department) {
                        departmentId = department.id;
                    }
                }

                /*
                 * ==========================================
                 * EMPLOYEE TABLE
                 * ==========================================
                 */

                const existingEmployee =
                    await prisma.employee.findUnique({
                        where: {
                            employeeId: employeeId
                        }
                    });

                if (!existingEmployee) {

                    await prisma.employee.create({

                        data: {
                            employeeId,
                            name,
                            departmentId,
                            designation,
                            personalEmail,
                            companyEmail,
                            superiorName,
                            hodName
                        }

                    });

                    employeeCreated++;

                } else {

                    employeeSkipped++;

                }

                /*
                 * ==========================================
                 * USER TABLE
                 * ==========================================
                 */

                const existingUser =
                    await prisma.user.findUnique({
                        where: {
                            employeeId: employeeId
                        }
                    });

                if (existingUser) {

                    userSkipped++;

                    continue;
                }

                /*
                 * ==========================================
                 * DETERMINE EMAIL
                 * ==========================================
                 */

                let loginEmail = companyEmail;

                /*
                 * If employee has no company email,
                 * create a unique internal email.
                 */

                if (!loginEmail) {

                    loginEmail =
                        `${employeeId}@slr.local`;

                    generatedEmails++;

                }

                /*
                 * ==========================================
                 * CHECK EMAIL DUPLICATE
                 * ==========================================
                 */

                const emailUser =
                    await prisma.user.findUnique({
                        where: {
                            email: loginEmail
                        }
                    });

                if (emailUser) {

                    /*
                     * This should normally only happen if
                     * another employee already owns the email.
                     *
                     * Generate a unique internal email instead.
                     */

                    loginEmail =
                        `${employeeId}.${Date.now()}@slr.local`;

                    generatedEmails++;
                }

                /*
                 * ==========================================
                 * CREATE USER
                 * ==========================================
                 */

                await prisma.user.create({

                    data: {

                        employeeId,

                        name,

                        email: loginEmail,

                        password: hashedPassword,

                        role: "EMPLOYEE",

                        departmentId,

                        mustChangePassword: true,

                        isActive: true

                    }

                });

                userCreated++;

                console.log(
                    `USER CREATED: ${employeeId} - ${name}`
                );
            }

            /*
             * ==========================================
             * SUMMARY
             * ==========================================
             */

            const totalEmployees =
                await prisma.employee.count();

            const totalUsers =
                await prisma.user.count();

            console.log("");
            console.log("================================");
            console.log("IMPORT COMPLETE");
            console.log("================================");

            console.log(
                `Employee created : ${employeeCreated}`
            );

            console.log(
                `Employee skipped : ${employeeSkipped}`
            );

            console.log(
                `User created     : ${userCreated}`
            );

            console.log(
                `User skipped     : ${userSkipped}`
            );

            console.log(
                `Generated emails : ${generatedEmails}`
            );

            console.log(
                `Total employees  : ${totalEmployees}`
            );

            console.log(
                `Total users      : ${totalUsers}`
            );

            console.log(
                `Default password : ${DEFAULT_PASSWORD}`
            );

            console.log("================================");
            console.log("");

        } catch (err) {

            console.error("");
            console.error("❌ IMPORT FAILED");
            console.error(err);
            console.error("");

        } finally {

            await prisma.$disconnect();

        }

    });
