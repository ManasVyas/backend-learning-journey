import express from "express";
import tasks from "./routes/taskRoutes.js";
import errorHandler from "./middleware/error.js";
import notFound from "./middleware/notFound.js";
import logger from "./middleware/logger.js";

const PORT = process.env.PORT || 8000;

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(logger);

app.use("/api/tasks", tasks);

app.use(notFound);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Running on Port ${PORT}`);
});
