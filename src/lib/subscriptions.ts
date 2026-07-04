import { v4 as uuidv4 } from 'uuid'
import { DeleteCommand, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb'
import { getDynamoClient } from './dynamoClient'
import type { Subscription } from '../types/subscription'

const TABLE_NAME = import.meta.env.VITE_DYNAMODB_TABLE

export async function listSubscriptions(userId: string): Promise<Subscription[]> {
  const client = await getDynamoClient()
  const result = await client.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
    }),
  )
  return (result.Items ?? []) as Subscription[]
}

export async function createSubscription(
  input: Omit<Subscription, 'subscriptionId' | 'createdAt'>,
): Promise<Subscription> {
  const client = await getDynamoClient()
  const subscription: Subscription = {
    ...input,
    subscriptionId: uuidv4(),
    createdAt: new Date().toISOString(),
  }
  await client.send(new PutCommand({ TableName: TABLE_NAME, Item: subscription }))
  return subscription
}

export async function deleteSubscription(userId: string, subscriptionId: string): Promise<void> {
  const client = await getDynamoClient()
  await client.send(new DeleteCommand({ TableName: TABLE_NAME, Key: { userId, subscriptionId } }))
}

export async function updateSubscription(
  userId: string,
  subscriptionId: string,
  updates: { price: number; startDate: string },
): Promise<void> {
  const client = await getDynamoClient()
  await client.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { userId, subscriptionId },
      UpdateExpression: 'SET price = :price, startDate = :startDate',
      ExpressionAttributeValues: {
        ':price': updates.price,
        ':startDate': updates.startDate,
      },
    }),
  )
}
