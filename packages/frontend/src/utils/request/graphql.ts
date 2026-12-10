import type { Query as IGraphQLQuerySchema } from '@backend/graphql/schema'
import { type ExecutionResult, GraphQLError } from 'graphql'
import { environment } from '#environments/environment'
import { _core, type TResponse } from './_core'

export interface IQuery {
  variables: any
  query: string
}

export type IGraphQLResBody = ExecutionResult<IGraphQLQuerySchema>
export { IGraphQLQuerySchema }

export const graphqlUrl: string = new URL('api/graphql', environment.backendUrl).toString()

/**
 * 发送一个graphql请求
 * @param { IQuery } body - graphql的语句
 * @return { IGraphQLQuerySchema } 返回graphql的数据
 */
export async function requestGraphql(body: IQuery): Promise<IGraphQLResBody> {
  const res: TResponse<IGraphQLResBody> = await _core(graphqlUrl, {
    method: 'POST',
    body,
  })

  if ('error' in res) {
    return {
      data: null,
      errors: [new GraphQLError(res.error.message, { originalError: res.error })],
    }
  }

  return res.data
}
