import dotenv from "dotenv";
import path from "path";

// Define __dirname correctly for ESM
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env
dotenv.config({ path: path.resolve(__dirname, '../.env') });

console.log("Environment variables loaded");
