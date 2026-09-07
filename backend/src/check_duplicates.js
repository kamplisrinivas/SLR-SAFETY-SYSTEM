const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {

    console.log("");
    console.log("================================");
    console.log("EMPLOYEE DATABASE CHECK");
    console.log("================================");

    const employees = await prisma.employee.findMany({
        select: {
            employeeId: true,
            name: true,
            departmentId: true,
            designation: true,
            companyEmail: true,
            personalEmail: true
        },
        orderBy: {
            employeeId: "asc"
        }
    });

    console.log(`Total employees in database: ${employees.length}`);

    /*
     * ==========================================
     * CHECK DUPLICATE EMPLOYEE IDs
     * ==========================================
     */

    const idMap = new Map();

    for (const employee of employees) {

        const id = String(employee.employeeId)
            .trim()
            .replace(/^'+/, "");

        if (!idMap.has(id)) {
            idMap.set(id, []);
        }

        idMap.get(id).push(employee);
    }

    const duplicates = [];

    for (const [id, records] of idMap.entries()) {

        if (records.length > 1) {

            duplicates.push({
                employeeId: id,
                records
            });

        }
    }

    console.log("");
    console.log("Duplicate EmployeeIDs:", duplicates.length);

    if (duplicates.length > 0) {

        console.log("");
        console.log("DUPLICATES:");

        for (const duplicate of duplicates) {

            console.log("--------------------------------");

            console.log(
                `EmployeeID: ${duplicate.employeeId}`
            );

            duplicate.records.forEach((employee, index) => {

                console.log(
                    `${index + 1}. ${employee.name} | ` +
                    `${employee.designation} | ` +
                    `${employee.companyEmail}`
                );

            });

        }

    } else {

        console.log("✅ No duplicate EmployeeIDs found.");

    }


    /*
     * ==========================================
     * EMPLOYEE ID RANGE
     * ==========================================
     */

    const numericIds = employees
        .map(e => Number(
            String(e.employeeId)
                .trim()
                .replace(/^'+/, "")
        ))
        .filter(id => Number.isFinite(id));

    console.log("");

    if (numericIds.length > 0) {

        console.log(
            "Smallest EmployeeID:",
            Math.min(...numericIds)
        );

        console.log(
            "Largest EmployeeID:",
            Math.max(...numericIds)
        );

    }


    /*
     * ==========================================
     * USER COUNT
     * ==========================================
     */

    const totalUsers = await prisma.user.count();

    console.log("");
    console.log(`Total users: ${totalUsers}`);


    /*
     * ==========================================
     * FINAL
     * ==========================================
     */

    console.log("");
    console.log("================================");
    console.log("CHECK COMPLETE");
    console.log("================================");
    console.log("");

}

main()
    .catch(error => {

        console.error("");
        console.error("❌ ERROR");
        console.error(error);
        console.error("");

    })
    .finally(async () => {

        await prisma.$disconnect();

    });