const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const results = [];

const filePath = path.join(__dirname, "Location.csv");


// Clean values
const clean = (value) => {
  if (!value || value.trim().toUpperCase() === "NULL") {
    return null;
  }

  return value.trim();
};


// Read CSV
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


    const locations = new Set();


    for (const e of results) {

      const location = clean(e.Location);

      if (location) {
        locations.add(location);
      }

    }


    const data = Array.from(locations).map(name => ({
      name
    }));


    console.log(`Locations found: ${data.length}`);


    await prisma.location.createMany({

      data,

      skipDuplicates: true

    });


    console.log("✅ Locations imported successfully");


  } catch(err) {

    console.error("❌ Import failed:", err);

  }

  finally {

    await prisma.$disconnect();

  }

});