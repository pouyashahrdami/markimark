/**
 * components/providers/ModelConfigProvider.tsx
 *
 * 'use client' provider component that wraps the app tree with Zustand store context.
 *
 * The store itself (modelConfigStore.ts) is a plain module.
 * This component is the Client boundary that makes the store accessible.
 */

'use client'

import React from 'react'

export function ModelConfigProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
