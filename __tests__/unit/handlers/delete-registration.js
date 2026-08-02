const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, DeleteCommand, GetCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.deleteRegistrationHandler = async (event) => {
  try {
    const registrationId = event.pathParameters.id;

    // Check if it exists first, so we can return a meaningful response either way
    const getCommand = new GetCommand({
      TableName: process.env.REGISTRATIONS_TABLE,
      Key: { registrationId },
    });

    const existing = await docClient.send(getCommand);

    if (!existing.Item) {
      return {
        statusCode: 404,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ message: "Registration not found" }),
      };
    }

    const deleteCommand = new DeleteCommand({
      TableName: process.env.REGISTRATIONS_TABLE,
      Key: { registrationId },
    });

    await docClient.send(deleteCommand);

    return {
      statusCode: 200,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ message: "Registration cancelled successfully" }),
    };
  } catch (err) {
    console.error("Error deleting registration:", err);
    return {
      statusCode: 500,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ message: "Could not cancel registration" }),
    };
  }
};