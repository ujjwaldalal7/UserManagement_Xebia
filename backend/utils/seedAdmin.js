import Admin from "../models/admin/Admin.js";

export const seedFirstAdmin = async () => {
  try {
    const count = await Admin.countDocuments();
    if (count === 0) {
      await Admin.create({
        name: "Super Admin",
        email: "admin@xebia.com",
        password: "Admin@123",
      });
      console.log("✅ Default admin seeded successfully:");
      console.log("   📧 Email:    admin@xebia.com");
      console.log("   🔑 Password: Admin@123");
      console.log("   ⚠️  Please change these credentials after first login!");
    } else {
      console.log(`ℹ️  ${count} admin(s) already exist. Skipping seed.`);
    }
  } catch (error) {
    console.error("❌ Failed to seed default admin:", error.message);
  }
};
