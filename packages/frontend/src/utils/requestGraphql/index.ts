import type { Query as IGraphQLQuerySchema } from '@backend/graphql/schema'
import { type ExecutionResult, GraphQLError } from 'graphql'
import { environment } from '#environments/environment'

export interface IQuery {
  variables: any
  query: string
}

export type IGraphQLResBody = ExecutionResult<IGraphQLQuerySchema>
export { IGraphQLQuerySchema }

/**
 * 发送一个请求
 * @param { IQuery } body - graphql的语句
 * @return { IGraphQLQuerySchema } 返回graphql的数据
 */
export async function requestGraphql(body: IQuery): Promise<IGraphQLResBody> {
  try {
    const abortController: AbortController = new AbortController()
    const reqTimeoutTimer: number | NodeJS.Timeout = setTimeout((): void => {
      abortController.abort()
    }, 60_000)
    const res: Response = await fetch(new URL('api/graphql', environment.backendUrl), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer 123456',
      },
      body: JSON.stringify(body),
      signal: abortController.signal,
    })

    clearTimeout(reqTimeoutTimer)

    return res.json()
  } catch (err: unknown) {
    const e: Error = err instanceof Error ? err : new Error(String(err))

    return {
      data: null,
      errors: [new GraphQLError(e.message, { originalError: e })],
    }
  }
}
