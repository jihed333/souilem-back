import { IUserModuleService } from "@medusajs/types";
import { Modules } from "@medusajs/utils";

export default async function createAdmin({ container }) {
  console.log("--- CREATING ADMIN USER ---");
  
  const userService: IUserModuleService = container.resolve(Modules.USER);

  try {
    const user = await userService.createUsers({
      email: "gpt22376@gmail.com",
      first_name: "Souilem",
      last_name: "Admin",
    });
    
    // In Medusa v2, passwords are separate identities
    // This script assumes the user didn't exist yet
    console.log("Admin User Created:", user.id);
    console.log("Email: gpt22376@gmail.com");
    console.log("Note: You may need to set the password via the Admin invite flow or via pg-crypto if this doesn't link automatically.");
    
  } catch (err) {
    if (err.message.includes("unique-constraint-violation")) {
       console.warn("User already exists or email is taken.");
    } else {
       console.error("Error creating user:", err.message);
    }
  }
}
