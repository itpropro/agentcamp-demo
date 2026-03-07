import { ref, readonly, type Ref, type DeepReadonly } from 'vue'
import type { DemoRunStep, DemoRunSSEEvent, DemoScenarioKey } from '~~/types/demo'

export interface UseAgentRunReturn {
  steps: DeepReadonly<Ref<DemoRunStep[]>>
  currentAgent: DeepReadonly<Ref<string>>
  isRunning: DeepReadonly<Ref<boolean>>
  finalOutput: DeepReadonly<Ref<string>>
  error: DeepReadonly<Ref<string>>
  activeStepKey: DeepReadonly<Ref<string | undefined>>
  startRun: (scenarioKey: DemoScenarioKey, message?: string) => void
  reset: () => void
}

const steps = ref<DemoRunStep[]>([])
const currentAgent = ref('')
const isRunning = ref(false)
const finalOutput = ref('')
const error = ref('')
const activeStepKey = ref<string | undefined>()

let abortController: AbortController | null = null

function resetState(): void {
  abortController?.abort()
  abortController = null
  steps.value = []
  currentAgent.value = ''
  isRunning.value = false
  finalOutput.value = ''
  error.value = ''
  activeStepKey.value = undefined
}

function doStartRun(scenarioKey: DemoScenarioKey, message?: string): void {
  resetState()
  isRunning.value = true
  abortController = new AbortController()

  $fetch
    .raw('/api/demo/run', {
      method: 'POST',
      body: { scenarioKey, message },
      responseType: 'stream',
      signal: abortController.signal,
    })
    .then((response) => {
      const body = response._data as ReadableStream<Uint8Array> | null
      if (!body) {
        error.value = 'No stream body returned.'
        isRunning.value = false
        return
      }

      const reader = body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      function processChunk(): void {
        reader
          .read()
          .then(({ done, value }) => {
            if (done) {
              isRunning.value = false
              return
            }

            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split('\n')
            buffer = lines.pop() ?? ''

            for (const line of lines) {
              if (line.startsWith('event:') || line.trim() === '') continue
              if (!line.startsWith('data:')) continue
              const jsonStr = line.slice(5).trim()
              if (!jsonStr) continue

              try {
                const payload = JSON.parse(jsonStr) as DemoRunSSEEvent

                if (payload.event === 'agent') {
                  currentAgent.value = payload.agentName
                }
                else if (payload.event === 'step') {
                  steps.value = [...steps.value, payload.step]
                  activeStepKey.value = payload.step.stepKey
                }
                else if (payload.event === 'done') {
                  finalOutput.value = payload.finalOutput
                  activeStepKey.value = undefined
                  isRunning.value = false
                }
                else if (payload.event === 'error') {
                  error.value = payload.message
                  activeStepKey.value = undefined
                  isRunning.value = false
                }
              }
              catch {
                // skip malformed JSON lines
              }
            }

            processChunk()
          })
          .catch((err) => {
            if (err instanceof DOMException && err.name === 'AbortError') return
            error.value = err instanceof Error ? err.message : 'Stream read error.'
            isRunning.value = false
          })
      }

      processChunk()
    })
    .catch((err) => {
      if (err instanceof DOMException && err.name === 'AbortError') return
      error.value = err instanceof Error ? err.message : 'Failed to start run.'
      isRunning.value = false
    })
}

export function useAgentRun(): UseAgentRunReturn {
  return {
    steps: readonly(steps),
    currentAgent: readonly(currentAgent),
    isRunning: readonly(isRunning),
    finalOutput: readonly(finalOutput),
    error: readonly(error),
    activeStepKey: readonly(activeStepKey),
    startRun: doStartRun,
    reset: resetState,
  }
}
