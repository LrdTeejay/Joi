const validateRequest = (schema) => {
    return (req, res, next) => {
        const options = {
            abortEarly: false, // include all errors
            allowUnknown: true, // ignore unknown props
            stripUnknown: true // remove unknown props
        };

        const { error, value } = schema.validate(req.body, options);
        
        if (error) {
            const validationError = error.details.map(x => x.message).join(', ');
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed', 
                errors: validationError      
            });
             }

        // validation successful
        req.body = value;
        next();
    };
};

export default validateRequest;            

