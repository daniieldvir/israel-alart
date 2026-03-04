import cors from "cors";
import express from "express";
import { loadHistory, startPolling } from "./alerts-history.js";
import { registerAlertRoutes } from "./alerts-routes.js";
import { registerGuidelinesRoutes } from "./guidelines-routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

registerAlertRoutes(app);
registerGuidelinesRoutes(app);

loadHistory();
startPolling();

app.listen(PORT, () => {
  console.log(`Israel alerts backend listening on http://localhost:${PORT}`);
});
