import { useEffect, useState } from 'react';

interface ApiState<T> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
}

export function useApi<T>(request: (signal: AbortSignal) => Promise<T>): ApiState<T> {
  const [state, setState] = useState<ApiState<T> & { request: typeof request }>({
    request,
    data: null,
    error: null,
    isLoading: true,
  });

  useEffect(() => {
    const controller = new AbortController();
    let isCurrentRequest = true;

    request(controller.signal)
      .then((data) => {
        if (isCurrentRequest) {
          setState({ request, data, error: null, isLoading: false });
        }
      })
      .catch((error: unknown) => {
        if (!isCurrentRequest || (error instanceof Error && error.name === 'AbortError')) {
          return;
        }

        setState({
          request,
          data: null,
          error: error instanceof Error ? error : new Error('Ocurrió un error inesperado.'),
          isLoading: false,
        });
      });

    return () => {
      isCurrentRequest = false;
      controller.abort();
    };
  }, [request]);

  if (state.request !== request) {
    return { data: null, error: null, isLoading: true };
  }

  return { data: state.data, error: state.error, isLoading: state.isLoading };
}
