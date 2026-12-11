import { Suspense, type ComponentType, type ReactNode } from "react";

interface LazyRouteProps {
    component: ComponentType;
    fallback?: ReactNode;
}

export const LazyRoute = ({ component: Component, fallback = null }: LazyRouteProps) => (
    <Suspense fallback={fallback}>
        <Component />
    </Suspense>
);
