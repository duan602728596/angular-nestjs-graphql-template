import { environment } from '#environments/environment'

interface ICoreRequestOptions {
  /** 请求方式 */
  method?: string
  /** POST时的请求的body */
  body?: any
  /** 超时 */
  timeout?: number
}

interface IArrayBufferRequestOptions extends ICoreRequestOptions {
  /** 返回的响应的数据类型 */
  responseType: 'arraybuffer'
}

interface ITextRequestOptions extends ICoreRequestOptions {
  /** 返回的响应的数据类型 */
  responseType: 'text'
}

interface IJsonRequestOptions extends ICoreRequestOptions {
  /** 返回的响应的数据类型 */
  responseType?: 'json'
}

type TResponseType = 'json' | 'arraybuffer' | 'text'
type TCoreRequestOptions = IArrayBufferRequestOptions | ITextRequestOptions | IJsonRequestOptions

/* 响应 */
interface IResponseSuccess<D> {
  data: D
}

interface IResponseFailed {
  error: Error
}

export type TResponse<D> = IResponseSuccess<D> | IResponseFailed

/* 创建默认的headers */
export function _defaultHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${environment.token}`,
  }
}

/* 定义函数逻辑 */
export function _core(url: string | URL | Request, options: IArrayBufferRequestOptions): Promise<TResponse<ArrayBuffer>>
export function _core(url: string | URL | Request, options: ITextRequestOptions): Promise<TResponse<string>>
export function _core<T>(url: string | URL | Request, options?: IJsonRequestOptions): Promise<TResponse<T>>

/**
 * 核心请求方法
 * @param {string} url - 请求地址
 * @param {TCoreRequestOptions} [options]
 */
export async function _core(
  url: string | URL | Request,
  options?: TCoreRequestOptions,
) {
  try {
    // 定义超时
    const abortController: AbortController = new AbortController()
    const reqTimeoutTimer: number | NodeJS.Timeout = setTimeout(abortController.abort, options?.timeout ?? 60_000)

    // 定义请求配置
    const _options: TCoreRequestOptions = options ?? {}
    const requestInit: RequestInit = {
      method: _options.method || 'GET',
      headers: _defaultHeaders(),
      body: _options.body ? JSON.stringify(_options.body) : undefined,
      signal: abortController.signal,
    }
    const res: Response = await fetch(url, requestInit)

    clearTimeout(reqTimeoutTimer)

    // 响应
    const _responseType: TResponseType = _options.responseType ?? 'json'

    if (_responseType === 'arraybuffer') {
      return { data: await res.arrayBuffer() }
    } else if (_responseType === 'text') {
      return { data: await res.text() }
    } else {
      return { data: await res.json() }
    }
  } catch (err: unknown) {
    return {
      error: Error.isError(err) ? err : new Error(String(err)),
    }
  }
}
