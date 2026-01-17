import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    const modules = [
        { name: "Customers", key: "customers" },
        { name: "Transactions", key: "transactions" },
        { name: "Redemption Request", key: "redemption_request" },
        { name: "Reports", key: "reports" }
    ];

    for (const mod of modules) {
        await prisma.AdminModule.upsert({
            where: { key: mod.key },
            update: {},
            create: mod
        });
    }

    console.log("Modules seeded.");
}

main()
    .then(() => prisma.$disconnect())
    .catch((e) => {
        console.error(e);
        prisma.$disconnect();
    });
