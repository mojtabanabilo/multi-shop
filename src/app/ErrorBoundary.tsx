import { LanguageSwitch } from "@/shared/LanguageSwitch";
import { useTranslation } from "react-i18next";
// src/app/ErrorBoundary.tsx
import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ErrorBoundaryProps {
  children: ReactNode;
  /** اگر UI سفارشی خواستی */
  fallback?: (args: { error: Error; reset: () => void }) => ReactNode;
  /** برای لاگ‌کردن (مثلاً Sentry) */
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
    this.props.onError?.(error, info);
  }

  reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    if (this.props.fallback) {
      return this.props.fallback({ error, reset: this.reset });
    }

    return <ErrorFallback error={error} reset={this.reset} />;
  }
}

function ErrorFallback({ error, reset }: { error: Error; reset: () => void }) {
  const { t } = useTranslation();
  const isDev = import.meta.env.DEV;

  return (
    <div
      
      className="flex h-dvh overflow-auto items-center justify-center bg-muted/30 p-4"
    >
      <Card className="w-full max-w-lg">
        <div className="mx-auto"><LanguageSwitch /></div>
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex size-14 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="size-7 text-destructive" />
          </div>
          <CardTitle className="text-xl">{t("Something went wrong")}</CardTitle>
          <CardDescription>
            {t("An unexpected error occurred. Try again or return to the home page.")}</CardDescription>
        </CardHeader>

        {isDev && (
          <CardContent>
            <div className="rounded-md border border-destructive/20 bg-destructive/5 p-3">
              <p className="mb-1 text-sm font-semibold text-destructive" dir="ltr">
                {error.name}: {error.message}
              </p>
              {error.stack && (
                <pre
                  dir="ltr"
                  className="max-h-48 overflow-auto text-left text-xs text-muted-foreground"
                >
                  {error.stack}
                </pre>
              )}
            </div>
          </CardContent>
        )}

        <CardFooter className="flex flex-wrap justify-center gap-2">
          <Button onClick={reset}>
            <RefreshCw className="size-4" />
            {t("Retry")}</Button>
          <Button
            variant="outline"
            onClick={() => {
              window.location.href = "/";
            }}
          >
            <Home className="size-4" />
            {t("Home")}</Button>
        </CardFooter>
      </Card>
    </div>
  );
}