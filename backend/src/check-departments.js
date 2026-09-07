const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {

    const departments =
        await prisma.department.findMany({
            orderBy: {
                name: "asc"
            },
            select: {
                id: true,
                name: true
            }
        });

    console.log("");
    console.log("================================");
    console.log("DATABASE DEPARTMENTS");
    console.log("================================");

    for (const department of departments) {

        console.log(
            `${department.id} -> "${department.name}"`
        );

    }

    console.log("================================");
    console.log(
        `Total departments: ${departments.length}`
    );
    console.log("================================");
    console.log("");

}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
    });