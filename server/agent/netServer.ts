import type Koa from 'koa'
import Router from 'koa-router'

import { addSseClient, getLatestAnalysis } from '@/agent/netSink'

export function attachAgentApi (app: Koa): void {
  const router = new Router()

  router.get('/agent/events', async (ctx) => {
    ctx.set({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    })
    ctx.status = 200
    ctx.respond = false

    const res = ctx.res
    res.write(': connected\n\n')

    const remove = addSseClient(res)
    res.on('close', remove)
  })

  router.get('/agent/state', (ctx) => {
    ctx.body = {
      analysis: getLatestAnalysis(),
    }
  })

  app.use(router.routes())
  app.use(router.allowedMethods())
}
