import { NextFunction, Request, Response } from "express";
import { acceptedTypes } from "../data/referenceTypes";
import { ReferenceTypeError } from "../errors/ReferenceTypeError";
import { BadRequestError } from "../errors/BadRequestError";

/**
 * Verifies that the type param is a known one
 */
export const checkReferenceType = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { type } = req.params;
    if (!acceptedTypes.includes(type)) {
      throw new ReferenceTypeError("Provided reference type is unknown");
    }
    next();
  } catch (err) {
    next(err);
  }
};

const SAFE_TITLE = /^[\p{L}\p{N}][\p{L}\p{N} _-]{0,127}$/u;

/**
 * Checks that the body contains the required information when
 * creating a specific type of reference model. The title is used as a
 * file name, so it must be a plain name without path characters.
 */
export const checkPayloadOnReferenceCreation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { type } = req.params;
    const body = req.body;
    const errors = [];

    if (!body.title)
      throw new BadRequestError("Missing title", [
        { field: "title", message: "Title is mandatory" },
      ]);

    if (typeof body.title !== "string" || !SAFE_TITLE.test(body.title))
      throw new BadRequestError("Invalid title", [
        {
          field: "title",
          message:
            "Title must start with a letter or digit and contain only letters, digits, spaces, '_' or '-'",
        },
      ]);

    if (type === "roles") {
      const mandatoryFields = [
        "roleDefinitions",
        "responsibilitiesAndObligations",
        "descriptions",
      ];

      mandatoryFields.forEach((f) => {
        if (!body[f])
          errors.push({
            field: f,
            message: "This field is mandatory when creating a role",
          });
      });
    } else {
      if (!body.definitions)
        errors.push({
          field: "definitions",
          message: "Missing mandatory definitions",
        });
    }

    if (errors.length)
      throw new BadRequestError("Missing mandatory fields", errors);

    next();
  } catch (err) {
    next(err);
  }
};
