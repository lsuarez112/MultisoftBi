import DashboardApp from '@/components/dashboard_v2_extracted/App'

export default function DashboardV2Extracted() {
  // We simply render the extracted App component as it contains the full test harness
  // including DndProvider and layout stores.
  return <DashboardApp />
}
