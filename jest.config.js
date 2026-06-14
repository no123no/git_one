module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.js$': 'babel-jest'
  },
  moduleFileExtensions: ['js', 'json'],
  testMatch: ['**/test/**/*.test.js'],
  collectCoverageFrom: [
    'app/statics/js/**/*.js',
    '!app/statics/js/**/*.test.js'
  ],
  coverageDirectory: 'test/coverage',
  verbose: true,
  setupFilesAfterEnv: ['<rootDir>/test/setup.js']
};