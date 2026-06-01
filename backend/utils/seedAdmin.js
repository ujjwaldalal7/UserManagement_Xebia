/**
 * seedAdmin.js
 * 
 * Utility script to automatically inject a master administrator account into the database 
 * on the very first boot. This ensures the system is not permanently locked out when deployed empty.
 */

import Admin from "../models/admin/Admin.js";

export const seedFirstAdmin = async () => {
  try {
    // Count existing admins to determine if seeding is necessary
    const count = await Admin.countDocuments();
    
    if (count === 0) {
      console.log("⚠️ No admins found. Seeding initial Super Admin...");
      await Admin.create({
        name: "Super Admin",
        email: "admin@xebia.com",
        password: "Admin@123",
        isActive: true
      });
      console.log("✅ Initial Super Admin created (admin@xebia.com / Admin@123)");
    } else {
      console.log(`ℹ️  ${count} admin(s) already exist. Skipping seed.`);
    }
  } catch (error) {
    console.error("❌ Error seeding initial admin:", error);
  }
};
