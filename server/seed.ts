import { db } from "./db";
import { familyMembers } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");
  
  // Check if family members already exist
  const existingMembers = await db.select().from(familyMembers);
  
  if (existingMembers.length === 0) {
    // Add default family members (you and your husband)
    await db.insert(familyMembers).values([
      { name: "Me", color: "#7c3aed" },     // Purple
      { name: "Husband", color: "#0891b2" }, // Cyan
    ]);
    console.log("Added default family members");
  } else {
    console.log("Family members already exist, skipping seed");
  }
  
  console.log("Seeding complete!");
}

seed().catch(console.error);
