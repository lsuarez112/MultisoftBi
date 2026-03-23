import { Navigate, useLocation } from "react-router-dom"
import { useAuthStore } from "@/store/useAuthStore"

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
    const location = useLocation()

    console.log('isAuthenticated en ProtectedRoute:', isAuthenticated)
    if (!isAuthenticated) {
        // Redirigimos a login guardando la ubicación intentada para volver luego
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    return <>{children}</>
}