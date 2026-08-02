 { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, ScanCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.listEventsHandler = async (event) => {
  try {
    const command = new ScanCommand({
      TableName: process.env.EVENTS_TABLE,
    });

    const response = await docClient.send(command);

    return {
      statusCode: 200,const
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify(response.Items),
    };
  } catch (err) {
    console.error("Error listing events:", err);
    return {
      statusCode: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({ message: "Could not fetch events" }),
    };
  }
};