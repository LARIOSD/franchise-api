export type RequestLogStatus = "success" | "fail";

export type RequestLogEntry = Readonly<{
  franchise: string | null;
  version: string | null;
  metadata: unknown | null;
  timestamp: string;
  status: RequestLogStatus;
  httpStatus: number;
  errorMessage: string | null;
}>;
