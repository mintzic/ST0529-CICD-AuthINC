/**
 * For a detailed explanation regarding each configuration property, visit:
 * https://jestjs.io/docs/configuration
 */

/** @type {import('jest').Config} */
const config = {
  testEnvironment: 'node',
  coveragePathIgnorePatterns: ['/node_modules/'],
  moduleFileExtensions: ['js', 'json', 'jsx', 'ts', 'tsx', 'node'],
  // setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  reporters: [
    'default',
    [
      'jest-html-reporter',
      {
        pageTitle: 'Backend Test Report',
        outputPath: '../test-reports/jest/index.html',
        includeFailureMsg: true,
      },
    ],
    [
      'jest-junit',
      {
        outputDirectory: '../test-reports/jest',
        outputName: 'junit.xml',
      },
    ],
  ],
  testMatch: ['**/__tests__/**/*.[jt]s?(x)', '**/?(*.)+(spec|test).[tj]s?(x)'],
  collectCoverage: true,
  coverageDirectory: '../test-reports/jest/coverage',
};

module.exports = config;
