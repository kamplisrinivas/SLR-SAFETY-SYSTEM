const Joi = require('joi');

const registerSchema = Joi.object({
    employeeId: Joi.string().allow('', null),
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    // password: Joi.string().min(6).required(),
    password: Joi.string().min(6).optional(),
    role: Joi.string().required(),
    department: Joi.string().allow('', null)
});

// const loginSchema = Joi.object({
//     email: Joi.string().email().required(),
//     password: Joi.string().required()
// });

const loginSchema = Joi.object({
    employeeId: Joi.string().required(),
    password: Joi.string().required()
});


const changePasswordSchema = Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string()
        .min(8)
        .pattern(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/
        )
        .required()
        .messages({
            "string.pattern.base":
                "Password must contain uppercase, lowercase, number and special character."
        }),
    confirmPassword: Joi.any()
        .valid(Joi.ref("newPassword"))
        .required()
});


module.exports = {
    registerSchema,
    loginSchema,
    changePasswordSchema
};