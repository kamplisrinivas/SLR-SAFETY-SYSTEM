const prisma = require("../src/config/db");
const bcrypt = require("bcryptjs");

const DEFAULT_PASSWORD = "SLR@2026";

async function syncUsers() {
  try {
    const employees = await prisma.employee.findMany();

    for (const emp of employees) {

      const emailToUse = emp.companyEmail || `${emp.employeeId}@mail.com`;

      // ✅ SAFE CHECK (both employeeId + email)
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [
            { employeeId: emp.employeeId },
            { email: emailToUse }
          ]
        }
      });

      if (existingUser) {
        console.log("Already exists:", emp.employeeId);
        continue;
      }

      const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

      await prisma.user.create({
        data: {
          employeeId: emp.employeeId,
          name: emp.name,
          email: emailToUse,
          password: hashedPassword,
          role: "EMPLOYEE",
          departmentId: emp.departmentId
        }
      });

      console.log("Created user for:", emp.employeeId);
    }

    console.log("✅ Backfill completed successfully");
    process.exit(0);

  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  }
}

syncUsers();