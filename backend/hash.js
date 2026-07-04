const bcrypt = require("bcryptjs");

async function run() {
  const password = "admin123"; // change if you want
  const hash = await bcrypt.hash(password, 10);
  console.log("BCRYPT HASH:", hash);
}

run();