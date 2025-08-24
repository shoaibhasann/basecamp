import { User } from "../model/user.model.js";
import asyncHandler from "../middleware/asyncHandler.middleware.js";
import ApiResponse from "../utils/apiResponse.utils.js";
import ApiError from "../utils/apiError.utils.js";
import { emailVerificationMailContent, sendEmail } from "../utils/mail.utils.js";


const generateAcessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);
    const acessToken = await user.generateAcessToken();
    const refreshToken = await user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { acessToken, refreshToken };
  } catch (error) {
    throw new ApiError(500, "Something went wrong while generating tokens");
  }
};

const registerUser = asyncHandler(async (req, res) => {
  const { fullName, username, email, password } = req.body;

  // check if user already exists
  const existingUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existingUser?.length) {
    return res.status(400).json(new ApiError(400, "User already exists"));
  }

  const user = await User.create({
    fullName,
    username,
    email,
    password,
    isEmailVerified: false,
  });

  const { unhashedToken, hashedToken, tokenExpiry } = await
    user.generateTemporaryToken();
  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = tokenExpiry;
  await user.save({ validateBeforeSave: false });

  console.log("unhashedToken", unhashedToken);

  await sendEmail({
    to: user.email,
    subject: "Verify your email for Basecamp",
    mailgenContent: emailVerificationMailContent(
      user.fullName,
      `${req.protocol}://${req.get(
        "host"
      )}/api/v1/auth/verify-email?token=${unhashedToken}`
    ),
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshTokens -emailVerificationToken -emailVerificationExpiry"
  );

  if(!createdUser){
    throw new ApiError(500, "Something went wrong while registering user");
  }

  return res.status(201).json(new ApiResponse(201, "User registered successfully. Please check your email to verify your account", createdUser));   
  
});

export { registerUser };
