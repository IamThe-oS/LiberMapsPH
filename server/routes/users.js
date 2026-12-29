const express = require('express');
const passport = require('passport');
const users = require('../controllers/users');
const { validateRegister, validateLogin } = require('../middleware/validate');
const ExpressError = require('../utils/ExpressError');

const router = express.Router();

router.get('/me', users.me);
router.post('/register', validateRegister, users.register);

router.post('/login', validateLogin, (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return next(new ExpressError(401, info?.message || 'Invalid username or password'));
    }
    req.logIn(user, (loginErr) => {
      if (loginErr) return next(loginErr);
      return users.login(req, res);
    });
  })(req, res, next);
});

router.post('/logout', users.logout);

module.exports = router;
