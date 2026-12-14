interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Cargando información…' }: LoadingStateProps) {
  return (
    <p className="state" role="status">
      {message}
    </p>
  );
}
