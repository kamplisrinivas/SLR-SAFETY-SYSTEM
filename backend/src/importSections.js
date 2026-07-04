const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const results = [];

const filePath = path.join(__dirname, "Section.csv");


const clean = (value) => {
  if (!value || value.trim().toUpperCase() === "NULL") {
    return null;
  }

  return value.trim();
};


fs.createReadStream(filePath)

.pipe(csv())

.on("data", (row) => {

  const cleanedRow = {};

  Object.keys(row).forEach(key => {

    cleanedRow[key.trim().replace(/^\uFEFF/, "")] = row[key];

  });


  results.push(cleanedRow);

})


.on("end", async () => {

  try {

    console.log("CSV Headers:");
console.log(Object.keys(results[0]));

    const sections = new Set();


    for (const e of results) {

      const section = clean(e.Sections);

      if (section) {
        sections.add(section);
      }

    }


    const data = Array.from(sections).map(name => ({
      name
    }));


    console.log(`Sections found: ${data.length}`);


    await prisma.section.createMany({

      data,

      skipDuplicates:true

    });


    console.log("✅ Sections imported successfully");


  } catch(err) {

    console.error("❌ Import failed:", err);

  }
  finally {

    await prisma.$disconnect();

  }

});