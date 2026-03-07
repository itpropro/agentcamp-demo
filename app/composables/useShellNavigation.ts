import type { NavigationMenuItem } from '@nuxt/ui'
import type { ComputedRef } from 'vue'
import { shellSections } from '~~/utils/shellSections'

export function useShellNavigation(): {
  currentSection: ComputedRef<(typeof shellSections)[number]>
  items: ComputedRef<NavigationMenuItem[]>
} {
  const route = useRoute()

  const items = computed<NavigationMenuItem[]>(() =>
    shellSections.map((section) => ({
      label: section.label,
      to: {
        path: section.to,
        query: typeof route.query.scenario === 'string' ? { scenario: route.query.scenario } : {},
      },
      icon: section.icon,
      active: route.path === section.to,
      badge: 'badge' in section ? section.badge : undefined,
    })),
  )

  const currentSection = computed(
    () => shellSections.find((section) => section.to === route.path) ?? shellSections[0],
  )

  return {
    currentSection,
    items,
  }
}
