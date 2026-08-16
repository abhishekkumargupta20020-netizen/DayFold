import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled UI Error:', error, errorInfo)
  }

  private handleReload = () => {
    window.location.reload()
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--sp-6)',
            backgroundColor: 'var(--bg-app)',
            color: 'var(--text-main)',
          }}
        >
          <Card style={{ maxWidth: 480, width: '100%', padding: 'var(--sp-6)', textAlign: 'center' }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                color: '#ef4444',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
                marginBottom: 'var(--sp-4)',
              }}
              aria-hidden="true"
            >
              !
            </div>
            <h2 style={{ fontSize: 'var(--fs-xl)', fontWeight: 600, marginBottom: 'var(--sp-2)' }}>
              Something went wrong
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-sm)', marginBottom: 'var(--sp-5)' }}>
              An unexpected error occurred in the application display. Don't worry, your data is safely saved.
            </p>
            {this.state.error && (
              <pre
                style={{
                  fontSize: '12px',
                  padding: 'var(--sp-3)',
                  backgroundColor: 'var(--bg-card-subtle, rgba(0,0,0,0.05))',
                  borderRadius: 'var(--radius-md)',
                  textAlign: 'left',
                  overflowX: 'auto',
                  marginBottom: 'var(--sp-5)',
                  color: 'var(--text-muted)',
                }}
              >
                {this.state.error.message}
              </pre>
            )}
            <div style={{ display: 'flex', gap: 'var(--sp-3)', justifyContent: 'center' }}>
              <Button variant="secondary" onClick={this.handleReset}>
                Try again
              </Button>
              <Button variant="primary" onClick={this.handleReload}>
                Reload page
              </Button>
            </div>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}
