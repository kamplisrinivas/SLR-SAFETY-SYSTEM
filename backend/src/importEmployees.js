const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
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

      console.log(`Total rows: ${results.length}`);


      const clean = (value) => {

        if (!value || value.trim().toUpperCase() === "NULL") {
          return null;
        }

        return value.trim();

      };


      const formatted = [];


      for (const e of results) {


        let departmentId = null;


        const departmentName = clean(e.Department);


        if (departmentName) {


          const department = await prisma.department.findUnique({

            where: {
              name: departmentName
            }

          });


          if (department) {

            departmentId = department.id;

          }

        }



        formatted.push({

          employeeId: clean(e.EmployeeID),

          name: clean(e.EmployeeName),

          departmentId: departmentId,

          designation: clean(e.Designation),

          personalEmail: clean(e.PersonalEmail),

          companyEmail: clean(e.CompanyEmail),

          superiorName: clean(e.SuperiorName),

          hodName: clean(e.HODName)

        });


      }



      console.log("Sample employee:");
      console.log(formatted[0]);



      await prisma.employee.createMany({

        data: formatted,

        skipDuplicates: true,

      });



      console.log("✅ Employees imported successfully");



    } catch (err) {


      console.error("❌ Import failed:", err);



    } finally {


      await prisma.$disconnect();


    }

  });