# Deploying Node.js Project on AWS Lambda

Follow these steps to deploy your Node.js project to AWS Lambda efficiently.

## Prerequisites
- AWS account with Lambda and API Gateway permissions  
- Node.js installed  
- AWS CLI configured with the necessary IAM role  

## Deployment Steps

### 1. **Prepare the Deployment Package**
Run the following command to create a ZIP package:
```sh
npm run zip
```
Ensure that `dist/server.js` contains the entry point function and that all dependencies are included in `node_modules`.

### 2. **Create a New AWS Lambda Function**
- Go to the AWS Lambda console.
- Click on **Create Function**.
- Select **Author from scratch**.
- Provide a function name and choose **Node.js** as the runtime.
- Set the **Handler** to `dist/server.handler`.
- Assign an appropriate IAM role for Lambda execution.

### 3. **Configure Environment Variables**
- In the AWS Lambda function settings, navigate to the **Configuration** tab.
- Add the required environment variables under the **Environment variables** section. (Make sure to add NODE_ENV=lambda)

### 4. **Upload the ZIP File to Lambda**
- In the AWS Lambda function settings, go to the **Code** tab.
- Click on **Upload from**, then select the ZIP file created in Step 1.
- Click **Deploy**.

### 5. **Integrate with API Gateway**
- Go to the **API Gateway** service in AWS.
- Click **Create API** → Select **HTTP API** or **REST API** (depending on your needs).
- Create a resource `{proxy+}` and enable proxy and CORS.
- Choose **Lambda Function** as the integration type and select your Lambda function.
- Configure the method response and integration response settings.

### 6. **Deploy and Test**
- Deploy the API and note the generated endpoint URL.
- Test your Lambda function via API Gateway by sending a request to the deployed endpoint.

Your Node.js application is now successfully deployed on AWS Lambda and accessible via API Gateway! 🚀
