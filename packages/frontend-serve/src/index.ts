import { existsSync } from 'node:fs'
import { join } from 'node:path'
import compression from 'compression'
import express, { type Express, type NextFunction, type Request, type Response } from 'express'
import mime from 'mime'
import { type IMetaHelperReturn, metaHelper } from './utils.ts'

const { __dirname }: IMetaHelperReturn = metaHelper(import.meta.url)
const templateDir: string = join(__dirname, '../template')

type TMiddlewareFunc = (req: Request, res: Response, next: NextFunction) => any

export interface IServerOptions {
  /** 静态资源服务路径 */
  staticDir: string
  /** 是否是ssr */
  ssrMiddleware?: TMiddlewareFunc
  /** 端口 */
  port?: number
}

/**
 * 启动服务
 */
export class Server {
  /**
   * 创建一个server
   * @param {IServerOptions} options
   * @return {Server}
   */
  static create(options: IServerOptions): Server {
    return new Server(options)
  }

  /** express app */
  public app: Express = express()
  /** 静态资源目录 */
  public staticDir: string
  /** index文件的文件路径 */
  public indexFile: string
  /** SSR的中间件函数 */
  public handleServerSideRenderMiddleware?: TMiddlewareFunc
  /** server的端口 */
  public port: number
  /** 404模板的地址 */
  #pageNotFound404File: string = join(templateDir, '404.html')

  /**
   * @constructor
   * @param {IServerOptions} options
   */
  constructor(options: IServerOptions) {
    this.staticDir = options.staticDir
    this.indexFile = this.#getIndexFile()
    this.handleServerSideRenderMiddleware = options.ssrMiddleware
    this.port = options.port ?? 5_160
    this.middlewareInit()
  }

  /**
   * 监听中间件
   * @return {void}
   */
  middlewareInit(): void {
    // 压缩中间件
    this.app.use(compression({ threshold: 0 }))

    // 静态资源中间件
    this.app.use(express.static(this.staticDir, {
      index: false,
      fallthrough: true,
      maxAge: 365 * 24 * (60 ** 2) * (10 ** 3),
    }))

    // 路由处理
    this.app.use(this.handleServerSideRenderMiddleware ?? this.handleAllRoutesMiddleware)

    // 404处理
    this.app.use(this.handle404NotFoundRouteMiddleware)
  }

  /**
   * 非SSR环境下的路由处理
   * @param {Request} req
   * @param {Response} res
   * @param {NextFunction} next
   * @return {void}
   */
  handleAllRoutesMiddleware: TMiddlewareFunc = (req: Request, res: Response, next: NextFunction): void => {
    // 根据url得到mime-type
    const mimeType: string | null = mime.getType(req.url)

    // 处理非html
    if (req.method !== 'GET' || !(!mimeType || mimeType === 'text/html')) {
      return next()
    }

    // 处理html
    res
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .sendFile(this.indexFile, (error: Error | undefined): void => {
        if (error)
          next(error)
      })
  }

  /**
   * 404处理
   * @param {Request} req
   * @param {Response} res
   * @param {NextFunction} next
   * @return {void}
   */
  handle404NotFoundRouteMiddleware: TMiddlewareFunc = (req: Request, res: Response, next: NextFunction): void => {
    res
      .status(404)
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .sendFile(this.#pageNotFound404File, (error: Error | undefined): void => {
        if (error)
          next(error)
      })
  }

  /**
   * 启动
   * @return {void}
   */
  start(): void {
    this.app.listen(this.port, '0.0.0.0', (): void => {
      console.log(`Start: http://localhost:${this.port}`)
    })
  }

  /**
   * 获取indexFile
   * @return {string}
   */
  #getIndexFile(): string {
    const indexFile: string = join(this.staticDir, 'index.html')

    if (existsSync(indexFile))
      return indexFile

    const indexCsrFile: string = join(this.staticDir, 'index.csr.html')
    return existsSync(indexCsrFile) ? indexCsrFile : indexFile
  }
}
