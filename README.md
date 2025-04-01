# Deploying Node.js Project on AWS Lambda

Follow these steps to deploy your Node.js project to AWS Lambda:

## Deployment Steps

1. **Run the following command to create a ZIP package:**
   ```sh
   npm run zip
   ```

2. **Create a new AWS Lambda function:**
   - Go to the AWS Lambda console.
   - Click on "Create Function."
   - Select "Author from scratch."
   - Provide a function name and choose "Node.js" as the runtime.
   - Set Handler to "dist/server.handler"

3. **Add environment variables:**
   - In the AWS Lambda function settings, navigate to the "Configuration" tab.
   - Add the required environment variables under the "Environment variables" section.

4. **Upload the ZIP file to Lambda:**
   - In the AWS Lambda function settings, go to the "Code" tab.
   - Click on "Upload from" and select the ZIP file created in Step 1.

5. **Add API Gateway integration:**
   - Create a new API Gateway (REST)
   - Create a resource {proxy+} and enable proxy and cors
   - Integrate with lambda
   - Create method response and integration response

6. **Configure API Gateway:**
   - Set up the HTTP method (e.g., `ANY`).
   - Ensure the Lambda function is properly integrated with API Gateway.
   - Deploy the API and note the generated endpoint URL.

Your Node.js application is now deployed on AWS Lambda and accessible via API Gateway!
