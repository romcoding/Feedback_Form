import { drizzle } from "drizzle-orm/mysql2";
import { questions } from "./drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

await db.insert(questions).values({
  question: "How can AI improve patient diagnosis and treatment in hospitals?",
  industry: "Healthcare",
  answer: null,
});

console.log("Question inserted successfully");
process.exit(0);
