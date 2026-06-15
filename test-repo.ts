import { connectDB, closeDB } from "./src/db.ts";
import { findByEmail, create } from "./src/repositories/users.repository.ts";

await connectDB();
//await findByEmail("test@test.fr");
await create({
  email: "nouveau@test.fr",
  password: "fakehash2",
  username: "Nouveau",
  role: "habitant",
  neighborhoodId: 1,
});
await closeDB();