import { useCallback, useEffect, useState } from 'react';

interface ApiState<T> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
}

export function useApi<T>(
  request: (signal: AbortSignal) => Promise<T>,
): ApiState<T> & { reload: () => void } {
  const [reloadToken, setReloadToken] = useState(0);
  const [state, setState] = useState<
    ApiState<T> & { request: typeof request; reloadToken: number }
  >({
    request,
    reloadToken: 0,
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
          setState({ request, reloadToken, data, error: null, isLoading: false });
        }
      })
      .catch((error: unknown) => {
        if (!isCurrentRequest || (error instanceof Error && error.name === 'AbortError')) {
          return;
        }

        setState({
          request,
          reloadToken,
          data: null,
          error: error instanceof Error ? error : new Error('Ocurrió un error inesperado.'),
          isLoading: false,
        });
      });

    return () => {
      isCurrentRequest = false;
      controller.abort();
    };
  }, [request, reloadToken]);

  const reload = useCallback(() => {
    setReloadToken((count) => count + 1);
  }, []);

  if (state.request !== request || state.reloadToken !== reloadToken) {
    return { data: null, error: null, isLoading: true, reload };
  }

  return { data: state.data, error: state.error, isLoading: state.isLoading, reload };
}
