const { body } = require("express-validator");

const blogValidation = [
    body("title").notEmpty().withMessage("Title must not be empty"),
    body("title").isString().withMessage("Title must be a String"),
    body("subtitle").if(body("status").not().equals("draft")).notEmpty().withMessage("Subtitle must not be empty"),
    body("subtitle").optional({ values: "falsy" }).isString().withMessage("Subtitle must be a String"),
    body("subtitle").optional({ values: "falsy" }).isLength({ max: 160 }).withMessage("Subtitle must be less than 160 characters."),
    body("topics").optional({ values: "falsy" }).isArray({ max: 5 }).withMessage("Topics must be less than 5"),
    body("previewImage").optional({ values: "falsy" }).isString(),
    body("status").optional().isIn(["draft", "published"]).withMessage("Status must be draft or published"),
];

module.exports = { blogValidation };
