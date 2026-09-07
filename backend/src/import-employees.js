const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const CSV_FILE = path.join(__dirname, "employees.csv");

const DEFAULT_PASSWORD = "SLR@2026";

/*
|--------------------------------------------------------------------------
| CLEAN VALUE
|--------------------------------------------------------------------------
*/

function clean(value) {
  if (value === undefined || value === null) {
    return null;
  }

  const text = String(value).trim();

  if (!text || text.toUpperCase() === "NULL") {
    return null;
  }

  return text;
}

/*
|--------------------------------------------------------------------------
| NORMALIZE NAME
|--------------------------------------------------------------------------
|
| Makes department/division/section matching more tolerant.
|
| Example:
|
| "EAndA - MBF"
| "E AND A - MBF"
| "E&A - MBF"
|
| can be compared consistently.
|
*/

function normalize(value) {
  if (!value) return "";

  return String(value)
    .trim()
    .toUpperCase()
    .replace(/&/g, "AND")
    .replace(/[^A-Z0-9]+/g, "")
    .trim();
}

/*
|--------------------------------------------------------------------------
| LOAD CSV
|--------------------------------------------------------------------------
*/

function loadCSV() {
  return new Promise((resolve, reject) => {
    const rows = [];

    fs.createReadStream(CSV_FILE)
      .pipe(csv())
      .on("data", (row) => {
        rows.push(row);
      })
      .on("end", () => {
        resolve(rows);
      })
      .on("error", reject);
  });
}

/*
|--------------------------------------------------------------------------
| MAIN IMPORT
|--------------------------------------------------------------------------
*/

async function main() {
  console.log("");
  console.log("==============================================");
  console.log("       EMPLOYEE + USER MASTER IMPORT");
  console.log("==============================================");
  console.log("");

  /*
  |--------------------------------------------------------------------------
  | READ CSV
  |--------------------------------------------------------------------------
  */

  const rows = await loadCSV();

  console.log(`CSV rows found: ${rows.length}`);
  console.log("");

  /*
  |--------------------------------------------------------------------------
  | PASSWORD
  |--------------------------------------------------------------------------
  */

  const hashedPassword = await bcrypt.hash(
    DEFAULT_PASSWORD,
    10
  );

  /*
  |--------------------------------------------------------------------------
  | LOAD MASTER DATA
  |--------------------------------------------------------------------------
  */

  console.log("Loading master data...");

  const divisions = await prisma.division.findMany();

  const departments = await prisma.department.findMany();

  const sections = await prisma.section.findMany();

  /*
  |--------------------------------------------------------------------------
  | CREATE LOOKUP MAPS
  |--------------------------------------------------------------------------
  */

  const divisionMap = new Map();

  for (const division of divisions) {
    divisionMap.set(
      normalize(division.name),
      division
    );
  }

  const departmentMap = new Map();

  for (const department of departments) {
    departmentMap.set(
      normalize(department.name),
      department
    );
  }

  /*
  |--------------------------------------------------------------------------
  | SECTION MAP
  |--------------------------------------------------------------------------
  |
  | Section names can repeat under different departments.
  |
  | Therefore:
  |
  | Department + Section
  |
  | is used for matching.
  |
  */

  const sectionMap = new Map();

  for (const section of sections) {
    const key =
      `${section.departmentId || ""}::${normalize(section.name)}`;

    sectionMap.set(key, section);
  }

  console.log(`Divisions loaded   : ${divisions.length}`);
  console.log(`Departments loaded : ${departments.length}`);
  console.log(`Sections loaded    : ${sections.length}`);
  console.log("");

  /*
  |--------------------------------------------------------------------------
  | COUNTERS
  |--------------------------------------------------------------------------
  */

  let employeeCreated = 0;
  let employeeUpdated = 0;

  let userCreated = 0;
  let userUpdated = 0;

  let skipped = 0;

  let departmentMatched = 0;
  let departmentMissing = 0;

  let divisionMatched = 0;
  let divisionMissing = 0;

  let sectionMatched = 0;
  let sectionMissing = 0;

  let generatedEmails = 0;

  /*
  |--------------------------------------------------------------------------
  | UNMATCHED VALUES
  |--------------------------------------------------------------------------
  */

  const unmatchedDepartments = new Set();
  const unmatchedDivisions = new Set();
  const unmatchedSections = new Set();

  /*
  |--------------------------------------------------------------------------
  | PROCESS EACH EMPLOYEE
  |--------------------------------------------------------------------------
  */

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];

    try {
      /*
      |--------------------------------------------------------------------------
      | EXCEL FIELDS
      |--------------------------------------------------------------------------
      */

      const employeeId = clean(row.EmployeeID);
      const name = clean(row.EmployeeName);

      const departmentName = clean(row.Department);

      const designation = clean(row.Designation);

      const gender = clean(row.Gender);

      const divisionName = clean(row.DivisionName);

      const sectionName = clean(row.SubDivision);

      const personalEmail = clean(row.PersonalEmail);

      const companyEmail = clean(row.CompanyEmail);

      const superiorName = clean(row.SuperiorName);

      const hodName = clean(row.HODName);

      /*
      |--------------------------------------------------------------------------
      | VALIDATE EMPLOYEE
      |--------------------------------------------------------------------------
      */

      if (!employeeId || !name) {
        console.log(
          `SKIPPED ROW ${i + 2}: EmployeeID or EmployeeName missing`
        );

        skipped++;
        continue;
      }

      /*
      |--------------------------------------------------------------------------
      | FIND DIVISION
      |--------------------------------------------------------------------------
      */

      let divisionId = null;

      if (divisionName) {
        const division =
          divisionMap.get(
            normalize(divisionName)
          );

        if (division) {
          divisionId = division.id;
          divisionMatched++;
        } else {
          divisionMissing++;

          unmatchedDivisions.add(
            divisionName
          );

          console.log(
            `⚠ DIVISION NOT FOUND: "${divisionName}" - ${employeeId}`
          );
        }
      }

      /*
      |--------------------------------------------------------------------------
      | FIND DEPARTMENT
      |--------------------------------------------------------------------------
      */

      let departmentId = null;

      if (departmentName) {
        const department =
          departmentMap.get(
            normalize(departmentName)
          );

        if (department) {
          departmentId = department.id;
          departmentMatched++;
        } else {
          departmentMissing++;

          unmatchedDepartments.add(
            departmentName
          );

          console.log(
            `⚠ DEPARTMENT NOT FOUND: "${departmentName}" - ${employeeId}`
          );
        }
      }

      /*
      |--------------------------------------------------------------------------
      | FIND SECTION
      |--------------------------------------------------------------------------
      |
      | First try:
      |
      | Department + Section
      |
      */

      let sectionId = null;

      if (sectionName) {
        const key =
          `${departmentId || ""}::${normalize(sectionName)}`;

        const section =
          sectionMap.get(key);

        if (section) {
          sectionId = section.id;
          sectionMatched++;
        } else {
          /*
          |--------------------------------------------------------------------------
          | FALLBACK
          |--------------------------------------------------------------------------
          |
          | If section isn't linked to the department,
          | search by section name alone.
          |
          */

          const possibleSections =
            sections.filter(
              (s) =>
                normalize(s.name) ===
                normalize(sectionName)
            );

          if (possibleSections.length === 1) {
            sectionId = possibleSections[0].id;
            sectionMatched++;
          } else {
            sectionMissing++;

            unmatchedSections.add(
              sectionName
            );

            console.log(
              `⚠ SECTION NOT FOUND: "${sectionName}" - ${employeeId}`
            );
          }
        }
      }

      /*
      |--------------------------------------------------------------------------
      | EMPLOYEE DATA
      |--------------------------------------------------------------------------
      */

      const employeeData = {
        name,
        divisionId,
        departmentId,
        sectionId,
        designation,
        gender,
        personalEmail,
        companyEmail,
        superiorName,
        hodName
      };

      /*
      |--------------------------------------------------------------------------
      | FIND EXISTING EMPLOYEE
      |--------------------------------------------------------------------------
      */

      const existingEmployee =
        await prisma.employee.findUnique({
          where: {
            employeeId
          }
        });

      /*
      |--------------------------------------------------------------------------
      | CREATE / UPDATE EMPLOYEE
      |--------------------------------------------------------------------------
      */

      if (existingEmployee) {
        await prisma.employee.update({
          where: {
            employeeId
          },
          data: employeeData
        });

        employeeUpdated++;
      } else {
        await prisma.employee.create({
          data: {
            employeeId,
            ...employeeData
          }
        });

        employeeCreated++;
      }

      /*
      |--------------------------------------------------------------------------
      | USER EMAIL
      |--------------------------------------------------------------------------
      */

      let loginEmail = companyEmail;

      if (!loginEmail) {
        loginEmail =
          `${employeeId}@slr.local`;

        generatedEmails++;
      }

      /*
      |--------------------------------------------------------------------------
      | FIND USER BY EMPLOYEE ID
      |--------------------------------------------------------------------------
      */

      const existingUser =
        await prisma.user.findUnique({
          where: {
            employeeId
          }
        });

      /*
      |--------------------------------------------------------------------------
      | CREATE USER
      |--------------------------------------------------------------------------
      */

      if (!existingUser) {
        /*
        |--------------------------------------------------------------------------
        | Check whether email already belongs to another user
        |--------------------------------------------------------------------------
        */

        const emailUser =
          await prisma.user.findUnique({
            where: {
              email: loginEmail
            }
          });

        if (emailUser) {
          loginEmail =
            `${employeeId}@slr.local`;

          generatedEmails++;

          /*
          |--------------------------------------------------------------------------
          | Extremely unlikely duplicate fallback
          |--------------------------------------------------------------------------
          */

          const fallbackUser =
            await prisma.user.findUnique({
              where: {
                email: loginEmail
              }
            });

          if (fallbackUser) {
            loginEmail =
              `${employeeId}.${Date.now()}@slr.local`;

            generatedEmails++;
          }
        }

        await prisma.user.create({
          data: {
            employeeId,
            name,
            email: loginEmail,
            password: hashedPassword,
            role: "EMPLOYEE",

            departmentId,
            divisionId,
            sectionId,

            mustChangePassword: true,
            isActive: true
          }
        });

        userCreated++;

        console.log(
          `USER CREATED: ${employeeId} - ${name}`
        );
      } else {
        /*
        |--------------------------------------------------------------------------
        | UPDATE EXISTING USER
        |--------------------------------------------------------------------------
        */

        await prisma.user.update({
          where: {
            id: existingUser.id
          },
          data: {
            name,

            departmentId,
            divisionId,
            sectionId
          }
        });

        userUpdated++;
      }

      /*
      |--------------------------------------------------------------------------
      | PROGRESS
      |--------------------------------------------------------------------------
      */

      if ((i + 1) % 100 === 0) {
        console.log(
          `Processed ${i + 1}/${rows.length}`
        );
      }
    } catch (error) {
      console.error(
        `ERROR processing EmployeeID ${row.EmployeeID}:`,
        error.message
      );

      skipped++;
    }
  }

  /*
  |--------------------------------------------------------------------------
  | FINAL SUMMARY
  |--------------------------------------------------------------------------
  */

  console.log("");
  console.log("==============================================");
  console.log("             IMPORT COMPLETE");
  console.log("==============================================");

  console.log("");

  console.log(
    `CSV rows           : ${rows.length}`
  );

  console.log(
    `Employee created   : ${employeeCreated}`
  );

  console.log(
    `Employee updated   : ${employeeUpdated}`
  );

  console.log(
    `Employee skipped   : ${skipped}`
  );

  console.log("");

  console.log(
    `User created       : ${userCreated}`
  );

  console.log(
    `User updated       : ${userUpdated}`
  );

  console.log("");

  console.log(
    `Division matched   : ${divisionMatched}`
  );

  console.log(
    `Division missing   : ${divisionMissing}`
  );

  console.log("");

  console.log(
    `Department matched : ${departmentMatched}`
  );

  console.log(
    `Department missing : ${departmentMissing}`
  );

  console.log("");

  console.log(
    `Section matched    : ${sectionMatched}`
  );

  console.log(
    `Section missing    : ${sectionMissing}`
  );

  console.log("");

  console.log(
    `Generated emails   : ${generatedEmails}`
  );

  /*
  |--------------------------------------------------------------------------
  | UNMATCHED DEPARTMENTS
  |--------------------------------------------------------------------------
  */

  if (unmatchedDepartments.size > 0) {
    console.log("");
    console.log("----------------------------------------------");
    console.log("UNMATCHED DEPARTMENTS");
    console.log("----------------------------------------------");

    for (const value of unmatchedDepartments) {
      console.log(`- ${value}`);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | UNMATCHED DIVISIONS
  |--------------------------------------------------------------------------
  */

  if (unmatchedDivisions.size > 0) {
    console.log("");
    console.log("----------------------------------------------");
    console.log("UNMATCHED DIVISIONS");
    console.log("----------------------------------------------");

    for (const value of unmatchedDivisions) {
      console.log(`- ${value}`);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | UNMATCHED SECTIONS
  |--------------------------------------------------------------------------
  */

  if (unmatchedSections.size > 0) {
    console.log("");
    console.log("----------------------------------------------");
    console.log("UNMATCHED SECTIONS");
    console.log("----------------------------------------------");

    for (const value of unmatchedSections) {
      console.log(`- ${value}`);
    }
  }

  console.log("");
  console.log("----------------------------------------------");
  console.log(
    `Default password   : ${DEFAULT_PASSWORD}`
  );
  console.log("----------------------------------------------");

  console.log("");
}

/*
|--------------------------------------------------------------------------
| RUN
|--------------------------------------------------------------------------
*/

main()
  .catch((error) => {
    console.error("");
    console.error("❌ IMPORT FAILED");
    console.error(error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });