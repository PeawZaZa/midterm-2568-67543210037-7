function errorHandler(err, req, res, next) {
    console.error('Error:', err.message);
    
    let statusCode = 500;
    
    if (err.message === 'Student not found') {
        statusCode = 404;
    } else if (err.message.includes('required') || 
               err.message.includes('Invalid') || 
               err.message.includes('Cannot')) {
        statusCode = 400;
    } else if (err.message.includes('UNIQUE')) {
        statusCode = 409;
        err.message = 'Student code or email already exists';
    }

    res.status(statusCode).json({
        error: err.message || 'Internal server error'
    });
}

module.exports = errorHandler;