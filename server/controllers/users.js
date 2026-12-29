const User = require('../models/user');
const ExpressError = require('../utils/ExpressError');

function serializeUser(user) {
  return {
    id: String(user._id),
    username: user.username,
    email: user.email,
  };
}

module.exports.register = async (req, res, next) => {
  try {
    const { email, username, password } = req.body;
    const user = new User({ email, username });
    const registeredUser = await User.register(user, password);

    req.login(registeredUser, (err) => {
      if (err) return next(err);
      return res.status(201).json({ user: serializeUser(registeredUser) });
    });
  } catch (err) {
    if (err.code === 11000) {
      return next(new ExpressError(409, 'An account with that email already exists'));
    }
    if (err.name === 'UserExistsError') {
      return next(new ExpressError(409, err.message));
    }
    return next(err);
  }
};

module.exports.login = (req, res) => {
  res.json({ user: serializeUser(req.user) });
};

module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy(() => {
      res.clearCookie('libermaps.sid');
      res.json({ message: 'Signed out' });
    });
  });
};

module.exports.me = (req, res) => {
  if (!req.user) {
    return res.json({ user: null });
  }
  return res.json({ user: serializeUser(req.user) });
};
