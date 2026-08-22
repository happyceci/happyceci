import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <main className="hero">
      <p className="eyebrow">TanStack Start + Cloudflare Workers</p>
      <h1>Hello, World!</h1>
      <p className="subtitle">Your first TanStack app is up and running.</p>
    </main>
  )
}
