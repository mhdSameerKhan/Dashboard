import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { AppRouter } from '@/routes/AppRouter';

export default function App() {
  return (
    <ThemeProvider>
      <TooltipProvider delay={300}>
        <Toaster>
          <AuthProvider>
            <AppRouter />
          </AuthProvider>
        </Toaster>
      </TooltipProvider>
    </ThemeProvider>
  );
}
