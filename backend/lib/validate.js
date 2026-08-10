// Wraps a Zod schema as Express middleware. On success, the parsed (and
// coerced/defaulted) value replaces req[part] so downstream handlers get
// clean data. On failure, responds 400 with a flat list of field errors
// instead of a raw Zod exception.
const validate = (schema, part = "body") => (req, res, next) => {
  const result = schema.safeParse(req[part]);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join(".") || part,
      message: issue.message,
    }));
    return res.status(400).json({ message: "Invalid request data", errors });
  }

  req[part] = result.data;
  next();
};

module.exports = validate;
