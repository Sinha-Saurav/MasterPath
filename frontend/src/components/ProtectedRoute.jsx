
import { useQuery } from "@tanstack/react-query";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import api from "../services/api";

export default function ProtectedRoute() {
  const location = useLocation();

  const {
    data: profile,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["myProfile"],
    queryFn: async () => {
      const { data } = await api.get("/me");
      return data;
    },
    retry: false,
    staleTime: 60 * 1000,
  });

  // Validate the session before showing protected pages.
  if (isPending || (isFetching && !profile)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app text-foreground">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">
            Checking your session...
          </p>
        </div>
      </div>
    );
  }

  // An invalid or expired session.
  if (isError && error?.response?.status === 401) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Do not confuse a server/network error with an invalid session.
  if (isError && !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app text-foreground p-6">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-semibold mb-2">
            Unable to verify your session
          </h2>
          <p className="text-sm text-muted-foreground mb-5">
            We couldn't connect to MasterPath. Please check your connection
            and try again.
          </p>
          <button
            onClick={() => refetch()}
            className="px-5 py-2 rounded-xl bg-primary text-white"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
