// || Setup of dynamo client and commands.

const { DynamoDBClient, ScanCommand, PutItemCommand, DeleteItemCommand } = require("@aws-sdk/client-dynamodb");
const express = require('express')

const awsConfig = require("./config.json");
const dynamoDBClient = new DynamoDBClient(awsConfig);


// || Returns user count.

async function countUsers() {
  const input = {
    TableName: "Users"
  };
  try {
    const command = new ScanCommand(input);
    const data = await dynamoDBClient.send(command);
    console.log("Command success:", data);
    return data["Count"];
  } catch (err) {
    console.error("Command error:", err);
  }
}


// || Returns meeting count.

async function countMeetings() {
  const input = {
    TableName: "Meetings"
  };
  try {
    const command = new ScanCommand(input);
    const data = await dynamoDBClient.send(command);
    console.log("Command success:", data);
    return data["Count"];
  } catch (err) {
    console.error("Command error:", err);
  }
}


// || Check if account exists via email.

async function checkAccountExists(email) {
  const input = {
    ExpressionAttributeValues: {
      ":a": {
        "S": email
      }
    },
    FilterExpression: "Email = :a",
    TableName: "Users"
  };
  try {
    const command = new ScanCommand(input);
    const data = await dynamoDBClient.send(command);
    console.log("Command success:", data);
    return data["Count"] === 0;
  } catch (err) {
    console.error("Command error:", err);
  }
}


// || Ensuring meeting doesn't exist in the database already, or availability clashes.

async function checkMeetingExists(datetime, attendees) {
  const input = {
    ExpressionAttributeNames: {
      "#D": "DateTime"
    },
    ExpressionAttributeValues: {
      ":a": {
        "S": datetime
      }
    },
    FilterExpression: "#D = :a",
    TableName: "Meetings"
  };
  try {
    const command = new ScanCommand(input);
    const data = await dynamoDBClient.send(command);
    console.log("Command success:", data);
    if (data["Count"] !== 0) {
      for (let i = 0; i < data["Items"].size(); i++) {
        if (data["Items"][i]["Attendees"][0] === attendees[0]
          || data["Items"][i]["Attendees"][1] === attendees[0]
          || data["Items"][i]["Attendees"][0] === attendees[1]
          || data["Items"][i]["Attendees"][1] === attendees[1]
        ) {
          return false;
        }
      }
      return true;
    } else {
      return true;
    }
  } catch (err) {
    console.error("Command error:", err);
  }
}


// || Details checker for registering.

async function checkCorrectDetails(email, password, role) {
  const input = {
    "ExpressionAttributeNames": {
      "#I": "ID",
      "#E": "Email",
      "#P": "Password",
      "#R": "Role"
    },
    ExpressionAttributeValues: {
      ":a": {
        "S": email
      }
    },
    FilterExpression: "Email = :a",
    ProjectionExpression: "#I, #E, #P, #R",
    TableName: "Users"
  };
  try {
    const command = new ScanCommand(input);
    const data = await dynamoDBClient.send(command);
    console.log("Command success:", data);

    if (data["Count"] === 0) {
      return false;
    }
    const item = data["Items"][0];

    if (item["Email"]["S"] === email && item["Password"]["S"] === password && item["Role"]["S"] === role) {
      console.log(item["ID"]["S"]);
      return item["ID"]["S"];
    } else {
      return false;
    }

    return;
  } catch (err) {
    console.error("Command error:", err);
  }
}


// || Register account, checking details

async function registerAccount(request, response) {
  let userID = (await countUsers() + 1).toString();
  const commandParameters = {
    TableName: "Users",
    Item: {
      "ID": { S: userID },
      "Name": { S: request.body["name"] },
      "Role": { S: request.body["role"] },
      "PeronalID": { S: request.body["personalid"] },
      "Filters": { SS: ["School 1", "Subject 1"] },
      "Email": { S: request.body["email"] },
      "Password": { S: request.body["password"] }
    }
  };

  exists = await checkAccountExists(request.body["email"]);

  if (exists) {
    console.log("Account does not exist, creating account.")
    try {
      const command = new PutItemCommand(commandParameters);
      const data = await dynamoDBClient.send(command);
      console.log("Command success:", data);
      response.send("true");
    } catch (err) {
      console.error("Command error:", err);
    }
  } else {
    console.log("Account already exists, creation cancelled.");
    response.send("false");
  }
};

// || Login details checking.

async function loginAccount(request, response) {

  correct = await checkCorrectDetails(request.body["email"], request.body["password"], request.body["role"]);

  if (correct === false) {
    console.log("Details incorrect.");
    response.send([
      "false",
      ""
    ]);
  } else {
    console.log("Details correct, logging in.")
    response.send([
      "true",
      correct
    ]);
  }
};


// || Get all user information.

async function getUsers(request, response) {
  const input = {
    "ExpressionAttributeNames": {
      "#N": "Name",
      "#E": "Email",
      "#P": "Password",
      "#R": "Role",
      "#F": "Filters"
    },
    ProjectionExpression: "#E, #P, #R, #N, #F",
    TableName: "Users"
  };
  try {
    const command = new ScanCommand(input);
    const data = await dynamoDBClient.send(command);
    console.log("Command success:", data);
    response.send(data);
  } catch (err) {
    console.error("Command error:", err);
  }

}


// || Get user by name.

async function getUser(request, response) {
  const input = {
    "ExpressionAttributeNames": {
      "#I": "ID",
      "#N": "Name",
      "#E": "Email",
      "#P": "Password",
      "#R": "Role",
      "#F": "Filters"
    },
    ExpressionAttributeValues: {
      ":a": {
        "S": request.body["name"]
      }
    },
    FilterExpression: "#N = :a",
    ProjectionExpression: "#E, #P, #R, #N, #F, #I",
    TableName: "Users"
  };
  try {
    const command = new ScanCommand(input);
    const data = await dynamoDBClient.send(command);
    console.log("Command success:", data);
    response.send(data);
  } catch (err) {
    console.error("Command error:", err);
  }

}


// || Get user from ID.

async function getUserFromID(request, response) {
  const input = {
    "ExpressionAttributeNames": {
      "#I": "ID",
      "#N": "Name",
      "#E": "Email",
      "#P": "Password",
      "#R": "Role",
      "#F": "Filters"
    },
    ExpressionAttributeValues: {
      ":a": {
        "S": request.body["id"]
      }
    },
    FilterExpression: "#I = :a",
    ProjectionExpression: "#E, #P, #R, #N, #F, #I",
    TableName: "Users"
  };
  try {
    const command = new ScanCommand(input);
    const data = await dynamoDBClient.send(command);
    console.log("Command success:", data);
    response.send(data);
  } catch (err) {
    console.error("Command error:", err);
  }
}


// || Get individual meeting via ID

async function getMeeting(request, response) {
  const input = {
    ExpressionAttributeValues: {
      ":a": { S: request.body["id"] },
    },
    FilterExpression: "ID = :a",
    TableName: "Meetings",
  };
  try {
    const command = new ScanCommand(input);
    const data = await dynamoDBClient.send(command);
    console.log("Command success:", data);
    response.send(data);
  } catch (err) {
    console.error("Command error:", err);
  }
}


// || Get all meetings including user.

async function getMeetings(request, response) {
  const input = {
    ExpressionAttributeValues: {
      ":user": { S: request.body["id"] },
    },
    ExpressionAttributeNames: {
      "#A": "Attendees"
    },
    FilterExpression: "contains(#A, :user)",
    TableName: "Meetings",
  };
  try {
    const command = new ScanCommand(input);
    const data = await dynamoDBClient.send(command);
    console.log("Command success:", data);
    response.send(data);
  } catch (err) {
    console.error("Command error:", err);
  }
}


// || Create meeting function.

async function createMeeting(request, response) {
  let bookingID = (await countMeetings() + 1).toString();
  const commandParameters = {
    TableName: "Meetings",
    Item: {
      "ID": { S: bookingID },
      "Description": { S: request.body["description"] },
      "DateTime": { S: request.body["datetime"] },
      "Attendees": { SS: request.body["attendees"] },
    }
  };

  free = await checkMeetingExists(request.body["datetime"], request.body["attendees"]);

  if (free) {
    console.log("Meeting does not exist, creating meeting.")
    try {
      const command = new PutItemCommand(commandParameters);
      const data = await dynamoDBClient.send(command);
      console.log("Command success:", data);
      response.send("true");
    } catch (err) {
      console.error("Command error:", err);
    }
  } else {
    console.log("Clash in availability, creation cancelled.");
    response.send("false");
  }
};


// || Cancel meeting function.

async function cancelMeeting(request, response) {
  const commandParameters = {
    TableName: "Meetings",
    Key: {
      "ID": { S: request.body["id"] }
    }
  };
  try {
    const command = new DeleteItemCommand(commandParameters);
    const data = await dynamoDBClient.send(command);
    response.send("true");
  } catch (err) {
    console.error("Command error:", err);
    response.send("false");
  }
}


// || Setup of node.js express.

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.listen(3000, () => console.log("Listening on http://localhost:3000"));

app.use(express.static("./public"));

app.post("/register", registerAccount);

app.post("/login", loginAccount);

app.get("/cards", getUsers);

app.post("/individual-card", getUser);

app.post("/all-meetings", getMeetings);

app.post("/individual-meeting", getMeeting);

app.post("/user-from-id", getUserFromID);

app.post("/create-meeting", createMeeting);

app.post("/cancel-meeting", cancelMeeting);