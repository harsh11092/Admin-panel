const Loading = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-mist-100">
      <div className="flex flex-col items-center gap-3">
        {/* Spinner */}
        <div className="w-12 h-12 border-4 border-mist-200 border-t-accent-500 rounded-full animate-spin"></div>

        {/* Loading Text */}
        <p className="text-slate-500 text-sm font-medium">
          Loading...
        </p>
      </div>
    </div>
  );
};

export default Loading;
