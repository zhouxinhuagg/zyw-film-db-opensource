import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || "页面渲染遇到异常",
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("[ZYW ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-[640px] px-5 py-24 text-center">
          <div className="border border-[#e2e4e4] bg-[#f6f7f7] p-8">
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a8082]">
              运行异常
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#262729]">
              页面暂时无法正常显示
            </h1>
            <p className="mt-3 text-sm text-[#555b5d]">{this.state.message}</p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="border border-[#262729] bg-[#262729] px-4 py-2 text-sm text-white"
              >
                刷新重试
              </button>
              <a href="/" className="border border-[#262729] px-4 py-2 text-sm text-[#262729]">
                返回首页
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
