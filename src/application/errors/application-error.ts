export class ApplicationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class EntityNotFoundError extends ApplicationError {}

export class ExternalServiceError extends ApplicationError {}

export class NotImplementedFranchiseError extends ApplicationError {}
