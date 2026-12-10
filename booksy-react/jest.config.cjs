module.exports = {
  testEnvironment: 'jsdom',
  testMatch: ['<rootDir>/test/**/*.spec.[jt]s?(x)'],
  restoreMocks: true,
  moduleNameMapper: { '^\\./apiUrl$': '<rootDir>/test/apiUrl.cjs' },
  transform: {
    '^.+\\.jsx?$': ['babel-jest', {
      presets: [
        ['@babel/preset-env', { targets: { node: 'current' } }],
        ['@babel/preset-react', { runtime: 'automatic' }],
      ],
    }],
  },
};
