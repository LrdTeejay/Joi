import Joi from 'joi';


export const registerSchema = Joi.object({
    username: Joi.string()
        .alphanum()
        .min(5)
        .max(30)
        .required()
        .trim()
        .messages({
            'string.min': 'Username must be at least 5 characters long',
            'any.required': 'Username is required'
        }),
    email: Joi.string()
        .email({ tlds: { allow: false } })
        .required()
        .trim()
        .lowercase(),
password: Joi.string()
        .min(8)       
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])'))
        .required()
        .messages({
            'string.min': 'Password must be at least 8 characters long',
            'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
        })

});
export const loginSchema = Joi.object({
    email: Joi.string()
        .email({ tlds: { allow: false } })
        .required()
        .trim()
        .lowercase()
        .messages({
            'string.email': 'Please enter a valid email',
            'any.required': 'Email is required'
        }),
    password: Joi.string()
        .required()
        .trim()
        .messages({
            'any.required': 'Password is required'
        })
});

export const projectSchema = Joi.object({
    title: Joi.string()
        .min(3)
        .max(100)
        .required()
        .trim()
        .messages({
            'string.min': 'Title must be at least 3 characters long',
            'string.max': 'Title cannot exceed 100 characters',
            'any.required': 'Title is required'
        }),
    description: Joi.string()
        .min(10)
        .max(1000)
        .required()
        .trim()
        .messages({
            'string.min': 'Description must be at least 10 characters long',
            'string.max': 'Description cannot exceed 1000 characters',
            'any.required': 'Description is required'
        }),
    status: Joi.string()
        .valid('pending', 'in-progress', 'completed')
        .default('pending')
});
