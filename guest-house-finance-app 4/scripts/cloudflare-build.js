const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

console.log("🚀 Starting Cloudflare Pages build for Guest House app...");

const apiDir = path.join(__dirname, "../src/app/api");
const tempApiDir = path.join(__dirname, "../src/app/_api_backup");

let moved = false;

try {
  // If static export is requested, temporarily move Next.js app/api out of the way
  // because Cloudflare Pages uses /functions for edge APIs!
  if (fs.existsSync(apiDir)) {
    console.log("📦 Stashing Next.js route handlers (Cloudflare Pages uses /functions)...");
    fs.renameSync(apiDir, tempApiDir);
    moved = true;
  }

  console.log("⚙️ Compiling Next.js with static export to out/ ...");
  execSync("npx next build", {
    stdio: "inherit",
    env: { ...process.env, NEXT_EXPORT: "true" },
  });

  console.log("✅ Static build complete in out/ directory for Cloudflare Pages!");
} catch (error) {
  console.error("❌ Build error:", error.message);
  process.exitCode = 1;
} finally {
  // Always restore api dir
  if (moved && fs.existsSync(tempApiDir)) {
    fs.renameSync(tempApiDir, apiDir);
    console.log("🔄 Restored Next.js API routes.");
  }
}
