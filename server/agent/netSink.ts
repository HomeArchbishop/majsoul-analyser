import type { ServerResponse } from 'node:http'

import type { AgentAnalysisSnapshot, AgentMessage, AgentSink } from './types'

type SseClient = {
  id: number
  res: ServerResponse
}

let nextClientId = 0
const clients = new Map<number, SseClient>()
let latestAnalysis: AgentAnalysisSnapshot | null = null

function writeSse (res: ServerResponse, message: AgentMessage): boolean {
  try {
    return res.write(`data: ${JSON.stringify(message)}\n\n`)
  } catch {
    return false
  }
}

function broadcast (message: AgentMessage): void {
  for (const [id, client] of clients) {
    if (!writeSse(client.res, message)) {
      clients.delete(id)
    }
  }
}

export const netSink: AgentSink = {
  onMessage (message) {
    if (message.type === 'analysis') {
      latestAnalysis = message.snapshot
    }
    broadcast(message)
  },
}

export function getLatestAnalysis (): AgentAnalysisSnapshot | null {
  return latestAnalysis
}

export function addSseClient (res: ServerResponse): () => void {
  const id = nextClientId++
  clients.set(id, { id, res })

  if (latestAnalysis !== null) {
    writeSse(res, { type: 'analysis', snapshot: latestAnalysis })
  }

  return () => {
    clients.delete(id)
  }
}
