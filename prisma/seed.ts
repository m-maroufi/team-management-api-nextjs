import { hasdPassword } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { Role } from "@/app/types";

async function main() {
  console.log("starting seed");
  // create  team

  const teams = await Promise.all([
    prisma.team.create({
      data: {
        name: "مهندسان",
        description: "این گروه برای توسعه دهندگان است",
        code: "EN-2024",
      },
    }),
    prisma.team.create({
      data: {
        name: "دیجیتال مارکتینگ",
        description: "این گروه برای  دیجیتال مارکتینگ است",
        code: "MARKET-2024",
      },
    }),
  ]);

  const sempleUserData = [
    {
      name: "محمد محمدی",
      email: "mohamad@gmail.com",
      team: teams[0],
      role: Role.MANAGER,
    },
    {
      name: "علی رضایی",
      email: "ali@gmail.com",
      team: teams[0],
      role: Role.USER,
    },
    {
      name: "حسین کریمی",
      email: "hossein@gmail.com",
      team: teams[0],
      role: Role.USER,
    },
    {
      name: "مهدی احمدی",
      email: "mehdi@gmail.com",
      team: teams[1],
      role: Role.MANAGER,
    },
    {
      name: "رضا قاسمی",
      email: "reza@gmail.com",
      team: teams[1],
      role: Role.USER,
    },
    {
      name: "امیر جعفری",
      email: "amir@gmail.com",
      team: teams[1],
      role: Role.USER,
    },
    {
      name: "سارا محمدی",
      email: "sara@gmail.com",
      team: teams[0],
      role: Role.USER,
    },
    {
      name: "نگار حسینی",
      email: "negar@gmail.com",
      team: teams[1],
      role: Role.USER,
    },
    {
      name: "زهرا صالحی",
      email: "zahra@gmail.com",
      team: teams[0],
      role: Role.USER,
    },
    {
      name: "یاسین عباسی",
      email: "yasin@gmail.com",
      team: teams[1],
      role: Role.ADMIN,
    },
  ];

  for (const user of sempleUserData) {
    await prisma.user.create({
      data: {
        name: user.name,
        email: user.email,
        teamId: user.team.id, // یا مستقیم teamId اگر داری
        role: user.role,
        password: await hasdPassword("12345678"),
      },
    });
  }
  console.log("seeding ended ...");
}

main()
  .catch((err) => {
    console.log("seeding data error : ", err);
    process.exit(1);
  })
  .finally(async () => {
    console.log("seed data successfully");
    await prisma.$disconnect();
  });
