// ✅ Load environment variables first
import "./loadEnv.js";  

import app from "./app.js";

import { GLOBALS } from "@config/constants.js";

const PORT = GLOBALS.PORT || 7901;


app.listen(PORT, () => {
  console.log(`${GLOBALS.APP_NAME} running on port ${PORT}`);
});