interface ErrorStateProps {
  message?: string;
}

export function ErrorState({
  message = 'Ocurrió un error. Inténtalo nuevamente.',
}: ErrorStateProps) {
  return (
    <div className="state state-error" role="alert">
      {message}
    </div>
  );
}
