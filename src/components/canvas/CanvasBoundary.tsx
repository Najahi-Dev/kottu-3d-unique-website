"use client";

import { Component, type ReactNode } from "react";

interface CanvasBoundaryProps {
  onError: () => void;
  children: ReactNode;
}

/** Keeps the page alive if the 3D code fails to load or crashes. */
export class CanvasBoundary extends Component<CanvasBoundaryProps, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}
