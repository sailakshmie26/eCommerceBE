const errorHandler = (err, req, res, next) => {
    console.log(err.stack || err.message);

    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    if(err.code === 11000){
        statusCode = 409;
        message = "This record already exists";
    }

    if(err.name === "ValidationError"){
        statusCode = 400;
        message = Object.values(err.errors)
        .map(error=> error.message)
        .join(", ");
    }

    if(err.name === "CastError"){
        statusCode = 400;
        message = "Invalid ID format.";
    }

    if(err.name === "JsonWebTokenError" || err.name === "TokenExpiredError"){
        statusCode = 401;
        message = "Invalid or expired authentication token."
    }

    res.status(statusCode).json({
        success: false,
        message
    });
}

export default errorHandler;