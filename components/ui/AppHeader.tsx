/**
 * components/ui/AppHeader.tsx
 *
 * Application header with branding and info.
 * This is a Server Component (no 'use client').
 */

export function AppHeader() {
  return (
    <header className="bg-primary text-primary-foreground">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">🎯 MarkiMark</h1>
            <p className="text-sm text-primary-foreground/80">
              AI-powered startup idea validation framework
            </p>
          </div>
          <div className="text-right text-sm text-primary-foreground/80">
            <p>Open source • Bring your own AI key</p>
          </div>
        </div>
      </div>
    </header>
  )
}
