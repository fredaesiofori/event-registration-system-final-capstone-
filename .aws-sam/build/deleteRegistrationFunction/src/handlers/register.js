const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");
const { randomUUID } = require("crypto");

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.registerHandler = async (event) => {
  try {
    let body;
    try {
      body = JSON.parse(event.body);
    } catch {
      return {
        statusCode: 400,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ message: "Invalid JSON in request body" }),
      };
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return {
        statusCode: 400,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ message: "Request body must be a JSON object" }),
      };
    }

    const { eventId, email, eventName } = body;

    // Basic input validation
    if (!eventId || !email || !eventName) {
      return {
        statusCode: 400,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({
          message: "eventId, eventName, and email are required",
        }),
      };
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      return {
        statusCode: 400,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ message: "Invalid email format" }),
      };
    }

    const registrationId = randomUUID();

    const command = new PutCommand({
      TableName: process.env.REGISTRATIONS_TABLE,
      Item: {
        registrationId,
        eventId,
        eventName,
        email,
        registeredAt: new Date().toISOString(),
      },
    });

    await docClient.send(command);

    return {
      statusCode: 201,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({
        message: "Registration successful",
        registrationId,
      }),
    };
  } catch (err) {
    console.error("Error registering attendee:", err);
    return {
      statusCode: 500,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ message: "Could not complete registration" }),
    };
  }
};
