class apiError extends Error{
    constructer(statuscode,
        message = "Something went wrong",
        stack ="",
        error = []){
        super(message)
        this.statuscode = statuscode;
        this.data = null;
        this.success = false;
        this.message = message;
        this.errors = error;

        if(stack){
            this.stack = stack;
        }
        else{
            Error.captureStackTrace(this,this.constructer);
        }
    }
}

export {apiError}