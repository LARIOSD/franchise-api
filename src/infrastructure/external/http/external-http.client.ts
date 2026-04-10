import axios from "axios";
import https from "node:https";
import type { ExternalRequestHeaders } from "./external-request.types";
import {
  EntityNotFoundError,
  ExternalServiceError,
} from "../../../application/errors/application-error";

type ExternalHttpGetRequest = Readonly<{
  requestUrl: string;
  serviceName: string;
  headers?: ExternalRequestHeaders;
  notFoundMessage?: string;
}>;

export class ExternalHttpClient {
  private readonly httpsAgent?: https.Agent;

  constructor(allowInsecureTls: boolean) {
    if (allowInsecureTls) {
      this.httpsAgent = new https.Agent({
        rejectUnauthorized: false,
      });
    }
  }

  async get<T>({
    requestUrl,
    serviceName,
    headers,
    notFoundMessage,
  }: ExternalHttpGetRequest): Promise<T> {
    try {
      const response = await axios.get<T>(requestUrl, {
        headers,
        httpsAgent: this.httpsAgent,
        validateStatus: () => true,
      });

      if (response.status === 404 && notFoundMessage) {
        throw new EntityNotFoundError(notFoundMessage);
      }

      if (response.status < 200 || response.status >= 300) {
        throw new ExternalServiceError(
          `${serviceName} request failed with status ${response.status}`,
        );
      }

      return response.data;
    } catch (error: unknown) {
      if (
        error instanceof EntityNotFoundError ||
        error instanceof ExternalServiceError
      ) {
        throw error;
      }

      throw new ExternalServiceError(`${serviceName} is unavailable`);
    }
  }
}
