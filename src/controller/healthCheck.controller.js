import asyncHandler from "../middleware/asyncHandler.middleware.js";
import ApiResponse from "../utils/apiResponse.utils.js";

const healthCheck = asyncHandler(async(req, res) => {
    res.status(200).json(new ApiResponse("Server is running"));
});

export { healthCheck };