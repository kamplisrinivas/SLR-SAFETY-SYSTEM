const authService = require('./auth.service');
const {
    registerSchema,
    loginSchema,
    changePasswordSchema
} = require('./auth.validation');

const register = async (req, res) => {

    try {

        const { error } = registerSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const user = await authService.registerUser(req.body);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            user
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }
};

const getUsers = async (req, res) => {

  try {

    const users = await authService.getUsers();

    res.status(200).json({
      success: true,
      data: users
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

const login = async (req, res) => {

    try {

        const { error } = loginSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        // const result = await authService.loginUser(
        //     req.body.email,
        //     req.body.password
        // );

        const result = await authService.loginUser(
    req.body.employeeId,
    req.body.password
);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token: result.token,
            user: result.user
        });

    } catch (err) {

    console.log("========== LOGIN ERROR ==========");
    console.log(err);
    console.log(err.stack);
    console.log("=================================");

    res.status(500).json({
        success: false,
        message: err.message
    });

}
};


const changePassword = async (req, res) => {

    try {

        const { error } = changePasswordSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        await authService.changePassword(
            req.user.id,
            req.body.currentPassword,
            req.body.newPassword
        );

        res.json({
            success: true,
            message: "Password changed successfully."
        });

    } catch (err) {

        res.status(400).json({
            success: false,
            message: err.message
        });

    }
};

const adminResetPassword = async (req, res) => {

    try {

        const { id } = req.params;
        const { newPassword } = req.body;

        if (!newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password is required."
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters."
            });
        }

        await authService.adminResetPassword(
            id,
            newPassword
        );

        res.status(200).json({
            success: true,
            message: "Password reset successfully. User must change password on next login."
        });

    } catch (err) {

        console.error("ADMIN RESET PASSWORD ERROR:", err);

        res.status(400).json({
            success: false,
            message: err.message
        });

    }
};

module.exports = {
    register,
    login,
    getUsers,
    changePassword,
    adminResetPassword
};  
