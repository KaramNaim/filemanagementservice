const lambdaLocal = require("lambda-local");

lambdaLocal
  .execute({
    event: {}, // Test event
    lambdaPath: "./dist/server.js", // path.resolve(__dirname, "dist/server.js"), // Transpiled Lambda function file
    profileName: "default", // Optional: AWS profile name
    region: "us-east-1", // Optional: AWS region
  })
  .then((response) => {
    console.log("Lambda Response:", response);
  })
  .catch((err) => {
    console.error("Lambda Error:", err);
  });
