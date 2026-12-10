import type { HttpResourceRequest } from '@angular/common/http'
import { mutation, query, type QueryBuilderOptions } from 'gql-query-builder'
import { graphqlUrl } from '#utils/request/graphql'

interface IGqlOptions {
  builder?: 'query' | 'mutation'
}

/**
 * 创建一个gql的HttpResourceRequest
 * @param {QueryBuilderOptions | Array<QueryBuilderOptions>} options
 * @param {IGqlOptions} [gqlOptions]
 * @return {HttpResourceRequest}
 */
export function gql(options: QueryBuilderOptions | Array<QueryBuilderOptions>, gqlOptions?: IGqlOptions): HttpResourceRequest {
  const _gqlOptions: IGqlOptions = gqlOptions ?? {}
  const builder: typeof query | typeof mutation = _gqlOptions.builder === 'mutation' ? mutation : query
  return {
    url: graphqlUrl,
    method: 'POST',
    body: builder(options),
  }
}

gql.mutation = gqlMutation

/**
 * 创建一个gql mutation的HttpResourceRequest
 * @return {HttpResourceRequest}
 */
function gqlMutation(...args: Parameters<typeof gql>): HttpResourceRequest {
  const _gqlOptions: IGqlOptions = args[1] ?? {}
  _gqlOptions.builder = 'mutation'
  return gql(args[0], _gqlOptions)
}
