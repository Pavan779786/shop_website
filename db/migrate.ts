import "dotenv/config";
import { migrate } from "drizzle-orm/libsql/migrator";
import { client, db } from "./index";

async function main() {
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Database migrations applied.");
}

main()
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  })
  .finally(() => {
    client.close();
  });
