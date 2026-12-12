// Los clientes del SDK de JavaScript v3 están incluidos en Lambda Node.js 22.
import {
  DynamoDBClient,
  QueryCommand,
  GetItemCommand,
  DeleteItemCommand,
  PutItemCommand,
} from "@aws-sdk/client-dynamodb";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
const db = new DynamoDBClient({ maxAttempts: 2 }),
  s3 = new S3Client({ maxAttempts: 2 });
const TableName = process.env.SCENARIO_TABLE,
  Bucket = process.env.SCENARIO_BUCKET;
const key = (owner, id) => ({ owner: { S: owner }, id: { S: id } });
const object = (owner, id) => ({
  Bucket,
  Key: "scenarios/" + owner + "/" + id + ".json",
});
const parse = (item) => item && JSON.parse(item.payload.S);
export const awsStore = {
  async list(owner) {
    const res = await db.send(
      new QueryCommand({
        TableName,
        KeyConditionExpression: "#o = :o",
        ExpressionAttributeNames: { "#o": "owner" },
        ExpressionAttributeValues: { ":o": { S: owner } },
        ConsistentRead: true,
      }),
    );
    return res.Items.map(parse);
  },
  async save(item, rows) {
    const { owner, id, expiresAt } = item;
    const params = object(owner, id);
    await s3.send(
      new PutObjectCommand({
        ...params,
        Body: JSON.stringify(rows),
        ContentType: "application/json",
      }),
    );
    try {
      await db.send(
        new PutItemCommand({
          TableName,
          Item: {
            ...key(owner, id),
            expiresAt: { N: String(expiresAt) },
            payload: { S: JSON.stringify(item) },
          },
        }),
      );
    } catch (error) {
      await s3.send(new DeleteObjectCommand(params));
      throw error;
    }
  },
  async get(owner, id) {
    return parse(
      (
        await db.send(
          new GetItemCommand({
            TableName,
            Key: key(owner, id),
            ConsistentRead: true,
          }),
        )
      ).Item,
    );
  },
  async inventory(owner, id) {
    const res = await s3.send(new GetObjectCommand(object(owner, id)));
    return JSON.parse(await res.Body.transformToString());
  },
  async remove(owner, id) {
    await s3.send(new DeleteObjectCommand(object(owner, id)));
    await db.send(new DeleteItemCommand({ TableName, Key: key(owner, id) }));
  },
};
