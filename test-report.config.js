module.exports = {
  reporters: [
    [
      "html",
      {
        outputFolder: "./test-reports/combined",
        mergeReports: true,
        includeFiles: ["./test-reports/playwright/**/*.json", "./test-reports/jest/**/*.xml"],
      },
    ],
  ],
};
