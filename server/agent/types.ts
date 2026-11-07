import type { MjaiAction, MjaiEvent } from '@/types/Mjai'

export interface AgentAnalysisSnapshot {
  candidates: Array<{
    action: MjaiAction
    score?: number | null
  }>
  choice: MjaiAction
  info: string
}

export type AgentMessage =
  | { type: 'events', events: MjaiEvent[] }
  | { type: 'analysis', snapshot: AgentAnalysisSnapshot }

export interface AgentSink {
  onMessage (message: AgentMessage): void
}

export interface AgentState {
  analysis: AgentAnalysisSnapshot | null
}
