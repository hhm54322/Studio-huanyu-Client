import { defineAsyncComponent, shallowRef, type Component } from 'vue'

// A cached import still completes asynchronously. Mount the resolved component
// on entry, keeping a lazy fallback for branches first reached after a resize.
function patientBody<T extends Component>(loader: () => Promise<{ default: T }>) {
  const component = shallowRef<T>(defineAsyncComponent<T>(loader))
  async function load() {
    component.value = (await loader()).default
  }
  return { component, load }
}

export const homeDesktopQuery = '(min-width: 701px)'
export const mobileHome = patientBody(() => import('@/components/common/MobileHome.vue'))
export const dentalProjects = patientBody(() => import('@/components/common/DentalProjectSelection.vue'))
export const dentalFlow = patientBody(() => import('@/components/common/DentalDesktopFlow.vue'))
