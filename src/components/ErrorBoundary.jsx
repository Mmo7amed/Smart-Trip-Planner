import React from 'react'
export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false } }
  static getDerivedStateFromError() { return { hasError: true } }
  render() {
    if (this.state.hasError) return <main className="grid min-h-screen place-items-center p-8"><div className="surface rounded-2xl border bg-white p-8 text-center"><h1 className="text-xl font-bold">Something went wrong</h1><p className="muted my-3 text-sm">The workspace could not be displayed.</p><button className="rounded-lg bg-blue-600 px-4 py-2 text-white" onClick={() => this.setState({ hasError: false })}>Try again</button></div></main>
    return this.props.children
  }
}
