import dotenv from "dotenv";
import app from "./app";
import { initModels } from "./config/db";

dotenv.config();

const  PORT  = process.env.APP_PORT || 3001;

// Start the server after connecting to DB
initModels().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
