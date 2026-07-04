const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const departments = new Set();

const filePath = path.join(__dirname, "employees.csv");


const clean = (value) => {
  if (!value || value.trim().toUpperCase() === "NULL") {
    return null;
  }

  return value.trim();
};


fs.createReadStream(filePath)
.pipe(csv())
.on("data", (row) => {

  const dept = clean(row.Department);

  if (dept) {
    departments.add(dept);
  }

})
.on("end", async () => {

  try {

    const data = Array.from(departments).map((name)=>({
      name
    }));

    console.log("Departments found:", data.length);

    await prisma.department.createMany({
      data,
      skipDuplicates:true
    });


    console.log("✅ Departments imported");

  } catch(err){

    console.error(err);

  } finally {

    await prisma.$disconnect();

  }

});