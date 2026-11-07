import { netSink } from '@/agent/netSink'
import type { AgentMessage } from '@/agent/types'
import type { MjaiAction, MjaiEvent } from '@/types/Mjai'

const sinks = [netSink]

function publish (message: AgentMessage): void {
  for (const sink of sinks) {
    sink.onMessage(message)
  }
}

const Agent = {
  publishEvents (events: MjaiEvent[]): void {
    if (events.length === 0) { return }
    publish({ type: 'events', events })
  },

  publishAnalysis (
    actions: MjaiAction[],
    choice: MjaiAction,
    info: string,
    scores?: Array<number | null>,
  ): void {
    publish({
      type: 'analysis',
      snapshot: {
        candidates: actions.map((action, i) => ({
          action,
          score: scores?.[i] ?? null,
        })),
        choice,
        info,
      },
    })
  },
}

export default Agent
