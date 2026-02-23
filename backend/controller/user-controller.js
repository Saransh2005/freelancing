const HttpError = require("../models/http-error")
const User = require("../models/user")
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const getUsers = async (req, res, next) => {
    let users;
    try {
        users = await User.find({}, '-password');
    } catch (err) {
        return next(new HttpError('Fetching users failed, please try again later.', 500));
    }
    res.json({ users: users.map(user => user.toObject({ getters: true })) });
};

const signup = async (req, res, next) => {
    const { name, email, password, role } = req.body;

    let existingUser;
    try {
        existingUser = await User.findOne({ email: email });
    } catch (err) {
        return next(new HttpError('Signing up failed, please try again later.', 500));
    }

    if (existingUser) {
        return next(new HttpError('User exists already, please login instead.', 422));
    }

    let hashedPassword;
    try {
        hashedPassword = await bcrypt.hash(password, 12);
    } catch (err) {
        return next(new HttpError('Could not create user, please try again.', 500));
    }

    const createdUser = new User({
        name,
        email,
        password: hashedPassword,
        image: req.file ? req.file.path : 'uploads/images/default.png',
        role,
        products: []
    });

    try {
        await createdUser.save();
    } catch (err) {
        return next(new HttpError('Signing up failed, please try again.', 500));
    }

    let token;
    try {
        token = jwt.sign(
            { userId: createdUser.id, email: createdUser.email, role: createdUser.role },
            process.env.JWT_KEY || 'secret_key',
            { expiresIn: '1h' }
        );
    } catch (err) {
        return next(new HttpError('Signing up failed, please try again.', 500));
    }

    res.status(201).json({
        userId: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        token: token,
        role: createdUser.role
    });
};

const login = async (req, res, next) => {
    const { email, password } = req.body;

    let existingUser;
    try {
        existingUser = await User.findOne({ email: email });
    } catch (err) {
        return next(new HttpError('Logging in failed, please try again later.', 500));
    }

    if (!existingUser) {
        return next(new HttpError('Invalid credentials, could not log you in.', 401));
    }

    let isValidPassword = false;
    try {
        isValidPassword = await bcrypt.compare(password, existingUser.password);
    } catch (err) {
        return next(new HttpError('Could not log you in, please check your credentials and try again.', 500));
    }

    if (!isValidPassword) {
        return next(new HttpError('Invalid credentials, could not log you in.', 401));
    }

    let token;
    try {
        token = jwt.sign(
            { userId: existingUser.id, email: existingUser.email, role: existingUser.role },
            process.env.JWT_KEY || 'secret_key',
            { expiresIn: '1h' }
        );
    } catch (err) {
        return next(new HttpError('Logging in failed, please try again.', 500));
    }

    res.json({
        userId: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
        token: token,
        role: existingUser.role
    });
};

const checkEmail = (req, res, next) => {
    // Just a placeholder for frontend compatibility, returns success
    res.status(201).json({ code: "SKIPPED" });
};

const getUser = async (req, res, next) => {
    let user;
    const uid = req.params.uid;

    try {
        user = await User.findById(uid, '-password').populate({
            path: 'products',
            populate: {
                path: 'heartsUsers',
                select: 'name email'
            }
        });
    } catch (err) {
        return next(new HttpError('Fetching user failed, please try again later.', 500));
    }

    if (!user) {
        return next(new HttpError('Could not find user for the provided id.', 404));
    }

    res.json({ user: user.toObject({ getters: true }) });
};

const searchUserByEmail = async (req, res, next) => {
    const { email } = req.query;

    let user;
    try {
        user = await User.findOne({ email: email }, 'id name email role image');
    } catch (err) {
        return next(new HttpError('Searching user failed.', 500));
    }

    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: user.toObject({ getters: true }) });
};

exports.getUsers = getUsers;
exports.signup = signup;
exports.login = login;
exports.checkEmail = checkEmail;
exports.getUser = getUser;
exports.searchUserByEmail = searchUserByEmail; // Maine ye line add kari hai
