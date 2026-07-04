import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb'
import { fetchAuthSession } from 'aws-amplify/auth'

export async function getDynamoClient() {
  const { credentials } = await fetchAuthSession()
  const client = new DynamoDBClient({
    region: import.meta.env.VITE_AWS_REGION,
    credentials,
  })
  return DynamoDBDocumentClient.from(client)
}

export async function getIdentityId(): Promise<string> {
  const { identityId } = await fetchAuthSession()
  if (!identityId) {
    throw new Error('Identity ID não disponível — verifique se o login foi concluído')
  }
  return identityId
}
