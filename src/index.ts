import "reflect-metadata";
import { container } from "./presentation/container/container";
import { TYPES } from "./container/types";
import { MyServer } from "./server";

const server = container.get<MyServer>(TYPES.MyServer);
server.run();
