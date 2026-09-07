const fs = require("fs");
const csv = require("csv-parser");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

/*
 * ============================================================
 * CONFIGURATION
 * ============================================================
 */

const filePath = "D:\\SLR-SAFETY-SYSTEM\\backend\\src\\new.csv";

const DEFAULT_PASSWORD = "SLR@2026";

const EXPECTED_EMPLOYEE_COUNT = 1585;


/*
 * ============================================================
 * CSV RESULTS
 * ============================================================
 */

const results = [];


/*
 * ============================================================
 * READ CSV
 * ============================================================
 */

fs.createReadStream(filePath)
    .pipe(csv())
    .on("data", (data) => {
        results.push(data);
    })
    .on("end", async () => {

        try {

            console.log("");
            console.log("================================");
            console.log("EMPLOYEE MASTER IMPORT");
            console.log("================================");
            console.log(`CSV rows: ${results.length}`);
            console.log("");


            /*
             * ========================================================
             * CLEAN VALUE
             * ========================================================
             */

            const clean = (value) => {

                if (value === undefined || value === null) {
                    return null;
                }

                const cleaned = String(value).trim();

                if (
                    !cleaned ||
                    cleaned.toUpperCase() === "NULL" ||
                    cleaned.toUpperCase() === "NA" ||
                    cleaned.toUpperCase() === "N/A"
                ) {
                    return null;
                }

                return cleaned;
            };


            /*
             * ========================================================
             * NORMALIZE EMPLOYEE ID
             * ========================================================
             */

            const normalizeEmployeeId = (value) => {

                const cleaned = clean(value);

                if (!cleaned) {
                    return null;
                }

                return cleaned
                    .replace(/^'+/, "")
                    .trim();
            };


            /*
             * ========================================================
             * NORMALIZE DEPARTMENT NAME
             *
             * This handles the differences between CSV and DB:
             *
             * CSV:
             * E AND A - MBF
             *
             * DB:
             * EAndA - MBF
             *
             * CSV:
             * LEGAL AND LIASIONING
             *
             * DB:
             * Legal & Liasioning
             *
             * CSV:
             * PPC
             *
             * DB:
             * PPC
             * ========================================================
             */

            const normalizeDepartmentName = (value) => {

                const cleaned = clean(value);

                if (!cleaned) {
                    return null;
                }

                return cleaned
                    .toUpperCase()
                    .replace(/&/g, "AND")
                    .replace(/\bE\s*AND\s*A\b/g, "EANDA")
                    .replace(/\bEANDA\b/g, "EANDA")
                    .replace(/\bLIASIONING\b/g, "LIASIONING")
                    .replace(/\bLIASIONING\b/g, "LIASIONING")
                    .replace(/\bINSTRUMATION\b/g, "INSTRUMATION")
                    .replace(/\s+/g, " ")
                    .trim();
            };


            /*
             * ========================================================
             * DEPARTMENT ALIASES
             *
             * These are based on the actual department names you
             * showed from your database.
             * ========================================================
             */

            const departmentAliases = {

                "LEGAL AND LIASIONING":
                    "LEGAL & LIASIONING",

                "E AND A - MBF":
                    "EANDA - MBF",

                "E AND A - POWER PLANT":
                    "EANDA - POWER PLANT",

                "E AND A - SMS":
                    "EANDA - SMS",

                "E AND A - 220 KV MRSS":
                    "EANDA - 220 KV MRSS",

                "E AND A - 66 KV MRSS":
                    "EANDA - 66 KV MRSS",

                "E AND A - SINTER PLANT":
                    "EANDA - SINTER PLANT",

                "E AND A - CMD":
                    "EANDA - CMD",

                "E AND A - INSTRUMATION LAB":
                    "EANDA - INSTRUMATION LAB",

                "E AND A - RMS":
                    "EANDA - RMS",

                "E AND A - AFHT":
                    "EANDA - AFHT",

                "E AND A  - POWER PLANT":
                    "EANDA - POWER PLANT",

                "COKE - OVEN PLANT":
                    "PROJECT - COKE - OVEN PLANT",

                "PRODUCTION PLANNING AND CONTROL":
                    "PPC"

            };


            /*
             * ========================================================
             * LOAD DEPARTMENTS
             * ========================================================
             */

            const departments =
                await prisma.department.findMany({
                    select: {
                        id: true,
                        name: true
                    }
                });


            console.log("");
            console.log("================================");
            console.log("DEPARTMENTS LOADED");
            console.log("================================");

            console.log(
                `Database departments: ${departments.length}`
            );

            console.log("");


            /*
             * ========================================================
             * CREATE DEPARTMENT MAP
             * ========================================================
             */

            const departmentMap = new Map();

            for (const department of departments) {

                const normalized =
                    normalizeDepartmentName(
                        department.name
                    );

                departmentMap.set(
                    normalized,
                    department
                );

            }


            /*
             * ========================================================
             * SPECIAL NORMALIZED LOOKUP
             * ========================================================
             */

            const findDepartment = (csvDepartmentName) => {

                const cleaned =
                    clean(csvDepartmentName);

                if (!cleaned) {
                    return null;
                }


                const normalized =
                    normalizeDepartmentName(
                        cleaned
                    );


                /*
                 * Direct match
                 */

                const direct =
                    departmentMap.get(
                        normalized
                    );

                if (direct) {
                    return direct;
                }


                /*
                 * Alias match
                 */

                const alias =
                    departmentAliases[
                        cleaned.toUpperCase()
                    ];

                if (alias) {

                    const aliasNormalized =
                        normalizeDepartmentName(
                            alias
                        );

                    const aliasDepartment =
                        departmentMap.get(
                            aliasNormalized
                        );

                    if (aliasDepartment) {
                        return aliasDepartment;
                    }
                }


                /*
                 * Additional explicit matches
                 */

                const specialMatches = {

                    "LEGAL AND LIASIONING":
                        "Legal & Liasioning",

                    "E AND A - MBF":
                        "EAndA - MBF",

                    "E AND A - POWER PLANT":
                        "EAndA - POWER PLANT",

                    "E AND A - SMS":
                        "EAndA - SMS",

                    "E AND A - 220 KV MRSS":
                        "EAndA - 220 KV MRSS",

                    "E AND A - 66 KV MRSS":
                        "EAndA - 66 KV MRSS",

                    "E AND A - SINTER PLANT":
                        "EAndA - SINTER PLANT",

                    "E AND A - CMD":
                        "EAndA - CMD",

                    "E AND A - INSTRUMATION LAB":
                        "EAndA - INSTRUMATION LAB",

                    "E AND A - RMS":
                        "EAndA - RMS",

                    "E AND A - AFHT":
                        "EAndA - AFHT",

                    "E AND A  - POWER PLANT":
                        "EAndA - POWER PLANT",

                    "COKE - OVEN PLANT":
                        "PROJECT - COKE - OVEN PLANT",

                    "PRODUCTION PLANNING AND CONTROL":
                        "PPC"
                };


                const special =
                    specialMatches[
                        cleaned.toUpperCase()
                    ];


                if (special) {

                    const department =
                        departments.find(
                            d =>
                                d.name.toUpperCase() ===
                                special.toUpperCase()
                        );

                    if (department) {
                        return department;
                    }
                }


                /*
                 * No department found
                 */

                return null;
            };


            /*
             * ========================================================
             * VALIDATE CSV
             * ========================================================
             */

            const csvEmployees = new Map();

            let invalidRows = 0;

            for (const row of results) {

                const employeeId =
                    normalizeEmployeeId(
                        row.EmployeeID
                    );

                const name =
                    clean(row.EmployeeName);


                if (!employeeId || !name) {

                    console.log("");
                    console.log("INVALID CSV ROW:");
                    console.log(row);

                    invalidRows++;

                    continue;
                }


                if (csvEmployees.has(employeeId)) {

                    console.log(
                        `DUPLICATE CSV EMPLOYEE ID: ${employeeId}`
                    );

                    continue;
                }


                csvEmployees.set(
                    employeeId,
                    row
                );
            }


            console.log("");
            console.log("================================");
            console.log("CSV VALIDATION");
            console.log("================================");

            console.log(
                `CSV rows           : ${results.length}`
            );

            console.log(
                `Valid employees    : ${csvEmployees.size}`
            );

            console.log(
                `Invalid rows       : ${invalidRows}`
            );

            console.log("");


            /*
             * ========================================================
             * GET ALL DATABASE EMPLOYEES
             * ========================================================
             */

            const databaseEmployees =
                await prisma.employee.findMany({
                    select: {
                        id: true,
                        employeeId: true,
                        name: true,
                        departmentId: true,
                        companyEmail: true
                    }
                });


            const databaseEmployeeMap =
                new Map();

            for (const employee of databaseEmployees) {

                databaseEmployeeMap.set(
                    employee.employeeId,
                    employee
                );
            }


            /*
             * ========================================================
             * FIND EMPLOYEES NOT PRESENT IN CSV
             * ========================================================
             */

            const employeesToDelete = [];


            for (const employee of databaseEmployees) {

                if (
                    !csvEmployees.has(
                        employee.employeeId
                    )
                ) {

                    employeesToDelete.push(
                        employee
                    );
                }
            }


            console.log("");
            console.log("================================");
            console.log("EMPLOYEES NOT IN CSV");
            console.log("================================");

            console.log(
                `Employees to delete: ${employeesToDelete.length}`
            );

            console.log("");


            /*
             * ========================================================
             * DISPLAY OLD EMPLOYEES
             * ========================================================
             */

            if (employeesToDelete.length > 0) {

                for (const employee of employeesToDelete) {

                    console.log(
                        `${employee.employeeId} - ${employee.name}`
                    );
                }

            } else {

                console.log(
                    "No employees need to be deleted."
                );
            }


            /*
             * ========================================================
             * CONFIRM EXPECTED COUNT
             * ========================================================
             */

            const expectedAfterDelete =
                databaseEmployees.length -
                employeesToDelete.length +
                (
                    csvEmployees.size -
                    databaseEmployeeMap.size +
                    employeesToDelete.length
                );


            console.log("");

            console.log(
                `Expected final employee count: ${csvEmployees.size}`
            );


            /*
             * ========================================================
             * HASH DEFAULT PASSWORD
             * ========================================================
             */

            const hashedPassword =
                await bcrypt.hash(
                    DEFAULT_PASSWORD,
                    10
                );


            /*
             * ========================================================
             * COUNTERS
             * ========================================================
             */

            let employeeCreated = 0;
            let employeeUpdated = 0;
            let employeeSkipped = 0;

            let userCreated = 0;
            let userUpdated = 0;

            let generatedEmails = 0;

            let departmentFixed = 0;
            let departmentNotFound = 0;

            const departmentsNotFound = new Map();


            /*
             * ========================================================
             * PROCESS EVERYTHING IN ONE TRANSACTION
             * ========================================================
             */

            await prisma.$transaction(
                async (tx) => {


                    /*
                     * ====================================================
                     * FIRST DELETE USERS FOR EMPLOYEES NOT IN CSV
                     * ====================================================
                     */

                    for (
                        const employee
                        of employeesToDelete
                    ) {

                        const user =
                            await tx.user.findUnique({
                                where: {
                                    employeeId:
                                        employee.employeeId
                                }
                            });


                        if (user) {

                            /*
                             * Check dependent CAPA assignments etc.
                             *
                             * We do NOT blindly delete users that may be
                             * referenced elsewhere.
                             */

                            const capaAssignments =
                                await tx.cAPAAssignment.count({
                                    where: {
                                        employeeId:
                                            user.id
                                    }
                                });


                            if (capaAssignments > 0) {

                                throw new Error(
                                    `Cannot delete user ${user.email} ` +
                                    `(${employee.employeeId}) because ` +
                                    `${capaAssignments} CAPA assignment(s) reference it.`
                                );
                            }


                            await tx.user.delete({
                                where: {
                                    id: user.id
                                }
                            });

                            console.log(
                                `USER DELETED: ${employee.employeeId}`
                            );
                        }
                    }


                    /*
                     * ====================================================
                     * DELETE OLD EMPLOYEES
                     * ====================================================
                     */

                    for (
                        const employee
                        of employeesToDelete
                    ) {

                        /*
                         * TrainingAttendance references Employee.
                         *
                         * We intentionally stop instead of deleting
                         * historical training data automatically.
                         */

                        const trainingCount =
                            await tx.trainingAttendance.count({
                                where: {
                                    employeeId:
                                        employee.id
                                }
                            });


                        if (trainingCount > 0) {

                            throw new Error(
                                `Cannot delete employee ` +
                                `${employee.employeeId} - ${employee.name}. ` +
                                `${trainingCount} training attendance record(s) ` +
                                `reference this employee.`
                            );
                        }


                        await tx.employee.delete({
                            where: {
                                id: employee.id
                            }
                        });


                        console.log(
                            `EMPLOYEE DELETED: ${employee.employeeId} - ${employee.name}`
                        );
                    }


                    /*
                     * ====================================================
                     * PROCESS CSV EMPLOYEES
                     * ====================================================
                     */

                    for (
                        const [employeeId, row]
                        of csvEmployees
                    ) {

                        const name =
                            clean(
                                row.EmployeeName
                            );

                        const companyEmail =
                            clean(
                                row.CompanyEmail
                            );

                        const personalEmail =
                            clean(
                                row.PersonalEmail
                            );

                        const designation =
                            clean(
                                row.Designation
                            );

                        const departmentName =
                            clean(
                                row.Department
                            );

                        const superiorName =
                            clean(
                                row.SuperiorName
                            );

                        const hodName =
                            clean(
                                row.HODName
                            );


                        /*
                         * ==================================================
                         * FIND DEPARTMENT
                         * ==================================================
                         */

                        let departmentId = null;

                        const department =
                            findDepartment(
                                departmentName
                            );


                        if (department) {

                            departmentId =
                                department.id;

                        } else if (
                            departmentName
                        ) {

                            departmentNotFound++;


                            const current =
                                departmentsNotFound.get(
                                    departmentName
                                ) || 0;


                            departmentsNotFound.set(
                                departmentName,
                                current + 1
                            );
                        }


                        /*
                         * ==================================================
                         * CHECK EXISTING EMPLOYEE
                         * ==================================================
                         */

                        const existingEmployee =
                            await tx.employee.findUnique({
                                where: {
                                    employeeId
                                }
                            });


                        /*
                         * ==================================================
                         * CREATE EMPLOYEE
                         * ==================================================
                         */

                        if (!existingEmployee) {

                            await tx.employee.create({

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


                            console.log(
                                `EMPLOYEE CREATED: ${employeeId} - ${name}`
                            );

                        }


                        /*
                         * ==================================================
                         * UPDATE EXISTING EMPLOYEE
                         *
                         * CSV is treated as master data.
                         * ==================================================
                         */

                        else {

                            const departmentChanged =
                                existingEmployee.departmentId !==
                                departmentId;


                            await tx.employee.update({

                                where: {
                                    id:
                                        existingEmployee.id
                                },

                                data: {

                                    name,

                                    departmentId,

                                    designation,

                                    personalEmail,

                                    companyEmail,

                                    superiorName,

                                    hodName
                                }
                            });


                            employeeUpdated++;


                            if (departmentChanged) {
                                departmentFixed++;
                            }


                            console.log(
                                `EMPLOYEE UPDATED: ${employeeId} - ${name}`
                            );
                        }


                        /*
                         * ==================================================
                         * DETERMINE USER LOGIN EMAIL
                         * ==================================================
                         */

                        let loginEmail =
                            companyEmail;


                        if (!loginEmail) {

                            loginEmail =
                                `${employeeId}@slr.local`;

                            generatedEmails++;
                        }


                        /*
                         * ==================================================
                         * FIND USER BY EMPLOYEE ID
                         * ==================================================
                         */

                        let user =
                            await tx.user.findUnique({

                                where: {
                                    employeeId
                                }
                            });


                        /*
                         * ==================================================
                         * IF USER DOES NOT EXIST
                         * ==================================================
                         */

                        if (!user) {

                            /*
                             * Check email collision.
                             */

                            const emailUser =
                                await tx.user.findUnique({

                                    where: {
                                        email:
                                            loginEmail
                                    }
                                });


                            if (
                                emailUser &&
                                emailUser.employeeId !==
                                employeeId
                            ) {

                                loginEmail =
                                    `${employeeId}@slr.local`;

                                generatedEmails++;


                                /*
                                 * Still duplicate?
                                 */

                                let counter = 1;

                                while (
                                    await tx.user.findUnique({
                                        where: {
                                            email:
                                                loginEmail
                                        }
                                    })
                                ) {

                                    loginEmail =
                                        `${employeeId}.${counter}@slr.local`;

                                    counter++;
                                }


                                console.log(
                                    `EMAIL COLLISION - GENERATED: ${loginEmail}`
                                );
                            }


                            await tx.user.create({

                                data: {

                                    employeeId,

                                    name,

                                    email:
                                        loginEmail,

                                    password:
                                        hashedPassword,

                                    role:
                                        "EMPLOYEE",

                                    departmentId,

                                    mustChangePassword:
                                        true,

                                    isActive:
                                        true
                                }
                            });


                            userCreated++;


                            console.log(
                                `USER CREATED: ${employeeId} - ${loginEmail}`
                            );

                        }


                        /*
                         * ==================================================
                         * UPDATE EXISTING USER
                         * ==================================================
                         */

                        else {

                            /*
                             * IMPORTANT:
                             *
                             * We DO NOT reset password for existing users.
                             *
                             * We only synchronize employee master fields.
                             */

                            await tx.user.update({

                                where: {
                                    id:
                                        user.id
                                },

                                data: {

                                    name,

                                    departmentId,

                                    isActive:
                                        true
                                }
                            });


                            userUpdated++;


                            console.log(
                                `USER UPDATED: ${employeeId} - ${user.email}`
                            );
                        }


                        console.log(
                            "--------------------------------"
                        );
                    }
                },

                {
                    timeout: 120000
                }
            );


            /*
             * ========================================================
             * FINAL COUNTS
             * ========================================================
             */

            const totalEmployees =
                await prisma.employee.count();

            const totalUsers =
                await prisma.user.count();


            /*
             * ========================================================
             * FINAL VALIDATION
             * ========================================================
             */

            const finalEmployees =
                await prisma.employee.findMany({

                    select: {
                        employeeId: true,
                        name: true
                    }
                });


            const finalEmployeeIds =
                new Set(
                    finalEmployees.map(
                        e => e.employeeId
                    )
                );


            const csvEmployeeIds =
                new Set(
                    csvEmployees.keys()
                );


            const missingFromDatabase = [];

            for (
                const employeeId
                of csvEmployeeIds
            ) {

                if (
                    !finalEmployeeIds.has(
                        employeeId
                    )
                ) {

                    missingFromDatabase.push(
                        employeeId
                    );
                }
            }


            const extraInDatabase = [];

            for (
                const employeeId
                of finalEmployeeIds
            ) {

                if (
                    !csvEmployeeIds.has(
                        employeeId
                    )
                ) {

                    extraInDatabase.push(
                        employeeId
                    );
                }
            }


            /*
             * ========================================================
             * SUMMARY
             * ========================================================
             */

            console.log("");
            console.log("================================");
            console.log("IMPORT COMPLETE");
            console.log("================================");

            console.log(
                `CSV rows             : ${results.length}`
            );

            console.log(
                `Valid CSV employees  : ${csvEmployees.size}`
            );

            console.log(
                `Employee created     : ${employeeCreated}`
            );

            console.log(
                `Employee updated     : ${employeeUpdated}`
            );

            console.log(
                `Employee skipped     : ${employeeSkipped}`
            );

            console.log(
                `User created         : ${userCreated}`
            );

            console.log(
                `User updated         : ${userUpdated}`
            );

            console.log(
                `Generated emails     : ${generatedEmails}`
            );

            console.log(
                `Department fixed     : ${departmentFixed}`
            );

            console.log(
                `Department not found : ${departmentNotFound}`
            );

            console.log(
                `Employees deleted    : ${employeesToDelete.length}`
            );

            console.log(
                `Invalid rows         : ${invalidRows}`
            );

            console.log(
                `Total employees      : ${totalEmployees}`
            );

            console.log(
                `Total users          : ${totalUsers}`
            );

            console.log(
                `Default password     : ${DEFAULT_PASSWORD}`
            );

            console.log("================================");


            /*
             * ========================================================
             * DEPARTMENTS NOT FOUND
             * ========================================================
             */

            if (
                departmentsNotFound.size > 0
            ) {

                console.log("");
                console.log("================================");
                console.log("DEPARTMENTS NOT FOUND");
                console.log("================================");


                for (
                    const [
                        departmentName,
                        count
                    ]
                    of departmentsNotFound
                ) {

                    console.log(
                        `"${departmentName}" -> ${count} employee(s)`
                    );
                }
            }


            /*
             * ========================================================
             * FINAL CSV COMPARISON
             * ========================================================
             */

            console.log("");
            console.log("================================");
            console.log("FINAL VALIDATION");
            console.log("================================");


            console.log(
                `Database employee count : ${totalEmployees}`
            );

            console.log(
                `CSV employee count      : ${csvEmployees.size}`
            );


            if (
                totalEmployees ===
                csvEmployees.size
            ) {

                console.log(
                    "✅ Employee count matches CSV."
                );

            } else {

                console.log(
                    `⚠️ Difference: ${
                        totalEmployees -
                        csvEmployees.size
                    }`
                );
            }


            /*
             * ========================================================
             * EXTRA EMPLOYEES
             * ========================================================
             */

            if (
                extraInDatabase.length > 0
            ) {

                console.log(
                    `⚠️ ${extraInDatabase.length} employee(s) exist in DB but not CSV.`
                );

            } else {

                console.log(
                    "✅ No extra employees in database."
                );
            }


            /*
             * ========================================================
             * MISSING EMPLOYEES
             * ========================================================
             */

            if (
                missingFromDatabase.length > 0
            ) {

                console.log(
                    `⚠️ ${missingFromDatabase.length} CSV employee(s) missing from DB.`
                );

                for (
                    const employeeId
                    of missingFromDatabase
                ) {

                    console.log(
                        `MISSING: ${employeeId}`
                    );
                }

            } else {

                console.log(
                    "✅ All CSV employees exist in database."
                );
            }


            /*
             * ========================================================
             * FINAL SUCCESS
             * ========================================================
             */

            console.log("");

            if (
                totalEmployees ===
                    EXPECTED_EMPLOYEE_COUNT &&
                extraInDatabase.length === 0 &&
                missingFromDatabase.length === 0
            ) {

                console.log(
                    "================================"
                );

                console.log(
                    "✅ SUCCESS"
                );

                console.log(
                    `✅ Employee count is exactly ${EXPECTED_EMPLOYEE_COUNT}`
                );

                console.log(
                    "✅ Database employee IDs exactly match CSV"
                );

                console.log(
                    "================================"
                );

            } else {

                console.log(
                    "================================"
                );

                console.log(
                    "⚠️ VALIDATION FAILED"
                );

                console.log(
                    `Expected employees: ${EXPECTED_EMPLOYEE_COUNT}`
                );

                console.log(
                    `Actual employees  : ${totalEmployees}`
                );

                console.log(
                    `Extra employees   : ${extraInDatabase.length}`
                );

                console.log(
                    `Missing employees : ${missingFromDatabase.length}`
                );

                console.log(
                    "================================"
                );
            }


            console.log("");

        } catch (err) {

            console.error("");
            console.error("================================");
            console.error("❌ IMPORT FAILED");
            console.error("================================");
            console.error(err);
            console.error("");

        } finally {

            await prisma.$disconnect();

        }
    });