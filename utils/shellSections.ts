import type { DemoShellSection } from '../types/demo'

export const shellSections = [
  {
    label: 'Overview',
    to: '/',
    icon: 'i-lucide-radar',
    eyebrow: 'Scenario posture',
    headline: 'Agents, systems, and approvals on one stage-ready surface.',
    description:
      'Frame the story fast: what triggered the flow, which specialists are active, and why the audience should trust the guardrails they are about to see.',
  },
  {
    label: 'Workflows',
    to: '/workflows',
    icon: 'i-lucide-git-branch-plus',
    eyebrow: 'Agent choreography',
    headline: 'See who hands off to whom and where humans stay in control.',
    description:
      'Walk through the orchestration path, the explicit gates, and the tool surfaces each specialist can access.',
  },
  {
    label: 'Systems',
    to: '/systems',
    icon: 'i-lucide-plug-zap',
    eyebrow: 'Adapter contracts',
    headline: 'Surface the systems behind the agents instead of hiding them.',
    description:
      'Every integration stays visible: access mode, trust boundary, queue pressure, and the capabilities the process is allowed to call.',
  },
  {
    label: 'Runs',
    to: '/runs',
    icon: 'i-lucide-scan-search',
    eyebrow: 'Trace playback',
    headline: 'Replay a run like an operator, not like a chatbot transcript.',
    description:
      'Follow the timeline, waiting states, human release points, and runtime payloads you can inspect live during the talk.',
    badge: 'live',
  },
] as const satisfies DemoShellSection[]
