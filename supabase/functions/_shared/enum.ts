export const enum ErrorCodes {
    OK = 200,
    Created = 201,
    Accepted = 202,
    NoContent = 204,
    MovedPermanently = 301,
    Found = 302,
    NotModified = 304,
    BadRequest = 400,
    Unauthorized = 401,
    Forbidden = 403,
    NotFound = 404,
    MethodNotAllowed = 405,
    Conflict = 409,
    InternalServerError = 500,
}

export const enum ErrorMessages {
    BodyRequired =
        "Body is required and must have at least one field to update",
    MethodNotAllowed = "Method not allowed",
    ProjectNotFound = "Project not found",
    NameAndDescriptionRequired = "Name and description are required",
}
