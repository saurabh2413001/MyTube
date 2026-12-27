// using promises
const asyncHandler = (requestHandler) => {
    return  (req, res, next) => {
        Promise.resolve(requestHandler(req, res, next))
        .catch((err) => next(err))
    }
}

export {asyncHandler}

// by using try and catch

// const asyncHandler = (fn) = asyn (req, res, next) => {
//     try {
//         await fn(req, res, next);
//     } catch (error) {
//         res.status(err.code || 500).json({
//             success: false,
//             meassage: err.message
//         })
//     }
// }