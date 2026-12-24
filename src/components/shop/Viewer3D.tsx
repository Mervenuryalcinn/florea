"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import type { ViewerContent } from "@/components/three/catalog/ViewerScene";
import { useT } from "@/lib/i18n/client";

const ViewerScene = dynamic(() => import("@/components/three/catalog/ViewerScene"), {
  ssr: false,
  loading: () => <ViewerLoading />,
});

function ViewerLoading() {
  const { t } = useT();
  return (
    <div className="flex h-full w-full items-center justify-center">
      <span className="eyebrow animate-pulse text-charcoal/50">{t.viewer.preparing}</span>
    </div>
  );
}

/** Lazy, fail-safe 3D viewer. Shows a message instead of a blank box when WebGL is unavailable. */
export function Viewer3D({ content, className = "" }: { content: ViewerContent; className?: string }) {
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const { t } = useT();
  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebgl(Boolean(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setWebgl(false);
    }
  }, []);

  return (
    <div className={`relative ${className}`}>
      {webgl === false ? (
        <div className="flex h-full items-center justify-center p-8 text-center text-sm text-charcoal/60">
          {t.viewer.noWebgl}
        </div>
      ) : webgl ? (
        <Boundary message={t.viewer.failed}>
          <ViewerScene content={content} />
        </Boundary>
      ) : (
        <ViewerLoading />
      )}
      <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap text-[0.65rem] uppercase tracking-[0.2em] text-charcoal/45">
        {t.viewer.hint}
      </p>
    </div>
  );
}

class Boundary extends Component<{ children: ReactNode; message: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="flex h-full items-center justify-center p-8 text-center text-sm text-charcoal/60">
        {this.props.message}
      </div>
    ) : (
      this.props.children
    );
  }
}
