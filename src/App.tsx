import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { Layout } from '@/components/layout/Layout'
import { Toaster } from '@/components/ui/sonner'
import Datasets from '@/pages/Datasets'
import DashboardV2 from '@/pages/DashboardV2'
import DashboardV2Extracted from '@/pages/DashboardV2Extracted'
import Index from '@/pages/Index'
import Login from '@/pages/Login'
import DashboardV3 from '@/pages/DashboardV3'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Index />} />
        <Route path="/dashboard" element={<DashboardV2 />} />
        <Route path="/dashboard-v2-extracted" element={<DashboardV2Extracted />} />
        <Route path="/dashboard-v3" element={<DashboardV3 />} />
        <Route path="/dashboard/:id" element={<DashboardV2 />} />
        <Route path="/datasets" element={<Datasets />} />
      </Route>
    </Routes>
  )
}

const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="bottom-right" theme="light" />
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
