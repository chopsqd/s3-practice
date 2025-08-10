import express, { type Application } from "express";
import { Logger } from "./common/utils";
import { storageRouter } from "./routes";

export class Server {
  private readonly logger = Logger.child({ label: Server.name });
  private readonly app: Application;

  public constructor() {
    this.app = express();

    this.configure();
  }

  private configure() {
    this.app.use(express.json());

    this.app.use("/storage", storageRouter);
  }

  public async start() {
    const PORT = 4000;

    this.app.listen(PORT, () => {
      this.logger.info(`Server running on port: ${PORT}`);
    });
  }
}