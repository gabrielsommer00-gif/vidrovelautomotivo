import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Ocorreu um erro inesperado ao carregar esta seção.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Erro capturado pelo ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl border border-zinc-200 bg-white p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-50 text-[#C8161D] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-xl font-bold text-zinc-950">
              Não foi possível exibir esta página
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Ocorreu uma falha temporária de conexão ou permissão ao carregar os dados do catálogo.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
