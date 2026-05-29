const sendToken = (user, statusCode, res) => {
  const token = user.getSignedToken();
  const options = {
    expires:  new Date(Date.now() + parseInt(process.env.JWT_COOKIE_EXPIRE) * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  };

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      data: {
        _id:        user._id,
        name:       user.name,
        email:      user.email,
        role:       user.role,
        avatar:     user.avatar,
        isVerified: user.isVerified,
      },
    });
};

export default sendToken;
