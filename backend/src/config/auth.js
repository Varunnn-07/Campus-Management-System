const VALID_ROLES = ['admin', 'faculty', 'student'];

if (!process.env.JWT_SECRET) {
  console.error('❌ FATAL: JWT_SECRET must be set in environment.');
  process.exit(1);
}

if (process.env.JWT_SECRET.length < 32) {
  console.error('❌ FATAL: JWT_SECRET must be at least 32 characters long.');
  process.exit(1);
}

module.exports = {
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  saltRounds: 12,
  VALID_ROLES,
  roles: {
    ADMIN: 'admin',
    FACULTY: 'faculty',
    STUDENT: 'student',
  },
};
