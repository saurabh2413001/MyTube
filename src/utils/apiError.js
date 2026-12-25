class apiError extends Error{
    constructer(statuscode,
        message = "Something went wrong",
        statck ="",
        error = []){
        super(message)
        this.statuscode = statuscode;
        this.data = null;
        this.success = false;
        this.message = message;
        this.errors = error;

        if(statck){
            this.statck = statck;
        }
        else{
            Error.captureStackTrace(this,this.constructer);
        }
    }
}

export {apiError}