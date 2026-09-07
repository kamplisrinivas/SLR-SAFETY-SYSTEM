const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../../config/db');

/**
 * REGISTER USER
 */
const registerUser = async (data) => {

    if (!data.employeeId) {
        throw new Error("employeeId is required");
    }

    const existingUser = await prisma.user.findUnique({
        where: { email: data.email }
    });

    if (existingUser) {
        throw new Error('Email already exists');
    }

    const DEFAULT_PASSWORD = "SLR@2026";
    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

    const user = await prisma.user.create({
    data: {
        employeeId: data.employeeId,
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role,
        departmentId: data.departmentId,
        divisionId: data.divisionId,
        sectionId: data.sectionId,
        mustChangePassword: true
    }
});

    const { password, ...safeUser } = user;
    return safeUser;
};

/**
 * LOGIN USER
 */
const loginUser = async (employeeId, password) => {

    const user = await prisma.user.findFirst({
        where: { employeeId }
    });

    if (!user) {
        throw new Error("User not found");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        throw new Error("Password not matched");
    }

    const token = jwt.sign(
    {
        id: user.id,
        employeeId: user.employeeId,
        role: user.role,
        departmentId: user.departmentId,
        divisionId: user.divisionId,
        sectionId: user.sectionId,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
);

    const { password: pwd, ...safeUser } = user;

    return {
        token,
        user: {
    id: safeUser.id,
    employeeId: safeUser.employeeId,
    name: safeUser.name,
    role: safeUser.role,
    departmentId: safeUser.departmentId,
    divisionId: safeUser.divisionId,
    sectionId: safeUser.sectionId,
    mustChangePassword: safeUser.mustChangePassword,
}
    };
};

const getUsers = async () => {
    return prisma.user.findMany({
        select: {
            id: true,
            name: true,
            role: true,
            email: true,
            employeeId: true
        }
    });
};

const changePassword = async (
    userId,
    currentPassword,
    newPassword
) => {

    const user = await prisma.user.findUnique({
        where: { id: userId }
    });

    if (!user) {
        throw new Error("User not found");
    }

    const match = await bcrypt.compare(
        currentPassword,
        user.password
    );

    if (!match) {
        throw new Error("Current password is incorrect");
    }

    if (currentPassword === newPassword) {
        throw new Error(
            "New password cannot be same as current password"
        );
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
        where: { id: userId },
        data: {
            password: hashed,
            mustChangePassword: false
        }
    });

    return true;
};

const adminResetPassword = async (userId, newPassword) => {

    const user = await prisma.user.findUnique({
        where: {
            id: userId
        }
    });

    if (!user) {
        throw new Error("User not found.");
    }

    const hashedPassword = await bcrypt.hash(
        newPassword,
        10
    );

    await prisma.user.update({
        where: {
            id: userId
        },
        data: {
            password: hashedPassword,
            mustChangePassword: true
        }
    });

    return true;
};

module.exports = {
    registerUser,
    loginUser,
    getUsers,
    changePassword,
    adminResetPassword
};
