import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useApp } from '@/context/AppContext';
import { initGoogleAuth, initGoogleAPI, requestAccessToken, getUserInfo } from '@/lib/googleApi';
import { Mail, Shield, FileSpreadsheet, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const { setUser, isAuthenticated } = useApp();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const init = async () => {
      try {
        await Promise.all([initGoogleAuth(), initGoogleAPI()]);
        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to initialize Google APIs:', error);
      }
    };
    init();
  }, []);

  const handleGoogleLogin = async () => {
    if (!isInitialized) {
      toast({
        title: 'Please wait',
        description: 'Google APIs are still loading...',
      });
      return;
    }

    setIsLoading(true);
    try {
      await requestAccessToken();
      const userInfo = await getUserInfo();
      setUser(userInfo);
      toast({
        title: 'Welcome!',
        description: `Signed in as ${userInfo.email}`,
      });
      navigate('/dashboard');
    } catch (error) {
      toast({
        title: 'Login failed',
        description: error instanceof Error ? error.message : 'Failed to sign in with Google',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    { icon: FileSpreadsheet, text: 'Import from CSV, Excel, or Google Sheets' },
    { icon: Mail, text: 'Send personalized emails with templates' },
    { icon: Zap, text: 'Track your email analytics locally' },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-8 animate-fade-in">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary mx-auto flex items-center justify-center mb-6">
              <Mail className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Email Outreach</h1>
            <p className="text-muted-foreground mt-2">
              Simple email campaigns from your browser
            </p>
          </div>

          <Card className="p-6 space-y-6">
            <div className="space-y-3">
              {features.map(({ icon: Icon, text }, index) => (
                <div key={index} className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-muted-foreground">{text}</span>
                </div>
              ))}
            </div>

            <Button
              onClick={handleGoogleLogin}
              disabled={isLoading || !isInitialized}
              size="lg"
              className="w-full"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Continue with Google
                </>
              )}
            </Button>

            <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center">
              <Shield className="w-3 h-3" />
              <span>We only access Gmail sending and Google Sheets reading</span>
            </div>
          </Card>

          <p className="text-xs text-center text-muted-foreground">
            Note: You'll need to configure your own Google Cloud Console Client ID
            <br />
            to enable OAuth authentication.
          </p>
        </div>
      </div>
    </div>
  );
}
