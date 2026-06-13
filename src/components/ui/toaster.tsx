import { Toaster as HotToaster } from 'react-hot-toast';

// Wrapper de react-hot-toast con el tema oscuro de PWNotes.
export function Toaster() {
  return (
    <HotToaster
      position="bottom-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#0D1526',
          color: '#F0F4FF',
          border: '1px solid #1A2740',
          borderRadius: '8px',
          fontSize: '14px',
        },
        success: {
          iconTheme: { primary: '#10B981', secondary: '#0D1526' },
        },
        error: {
          iconTheme: { primary: '#EF4444', secondary: '#0D1526' },
        },
      }}
    />
  );
}
