import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Linkedin, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface LinkedInStatusResponse {
  connected: boolean;
  needsReconnect?: boolean;
}

export function LinkedInConnect() {
  const [isConnecting, setIsConnecting] = useState(false);
  const { toast } = useToast();

  // Check LinkedIn connection status
  const { data: status, isLoading } = useQuery<LinkedInStatusResponse>({
    queryKey: ["/api/auth/linkedin/status"],
  });

  // Disconnect mutation
  const disconnectMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/linkedin/disconnect");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/linkedin/status"] });
      toast({
        title: "Disconnected",
        description: "Your LinkedIn account has been disconnected",
      });
    },
  });

  // Handle OAuth callback from LinkedIn
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    const storedState = localStorage.getItem('linkedin_oauth_state');

    if (code && state) {
      // Verify state matches (client-side check before server verification)
      if (state !== storedState) {
        toast({
          title: "Security error",
          description: "OAuth state mismatch. Please try again.",
          variant: "destructive",
        });
        window.history.replaceState({}, document.title, window.location.pathname);
        localStorage.removeItem('linkedin_oauth_state');
        return;
      }

      // Exchange code for token (server will verify state again)
      setIsConnecting(true);
      
      apiRequest("POST", "/api/auth/linkedin/callback", { code, state })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            queryClient.invalidateQueries({ queryKey: ["/api/auth/linkedin/status"] });
            toast({
              title: "Connected!",
              description: `LinkedIn account connected: ${data.profile.name}`,
            });
          } else {
            toast({
              title: "Connection failed",
              description: data.error || "Failed to connect LinkedIn account",
              variant: "destructive",
            });
          }
          // Clean up URL
          window.history.replaceState({}, document.title, window.location.pathname);
          localStorage.removeItem('linkedin_oauth_state');
        })
        .catch(error => {
          toast({
            title: "Connection failed",
            description: error.message || "Failed to connect LinkedIn account",
            variant: "destructive",
          });
          window.history.replaceState({}, document.title, window.location.pathname);
          localStorage.removeItem('linkedin_oauth_state');
        })
        .finally(() => {
          setIsConnecting(false);
        });
    }

    // Check for error
    const linkedinParam = params.get('linkedin');
    if (linkedinParam === 'error') {
      toast({
        title: "Connection failed",
        description: "Failed to connect to LinkedIn. Please try again.",
        variant: "destructive",
      });
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [toast]);

  const handleConnect = async () => {
    try {
      const res = await apiRequest("GET", "/api/auth/linkedin");
      const data = await res.json();
      
      // Store state for CSRF protection
      localStorage.setItem('linkedin_oauth_state', data.state);
      
      // Redirect to LinkedIn OAuth
      window.location.href = data.authUrl;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to initiate LinkedIn connection",
        variant: "destructive",
      });
    }
  };

  if (isLoading || isConnecting) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Linkedin className="h-5 w-5" />
            LinkedIn Connection
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Checking connection status...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Linkedin className="h-5 w-5" />
          LinkedIn Connection
        </CardTitle>
        <CardDescription>
          Connect your LinkedIn account to publish posts directly from this platform
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {status?.connected ? (
          <>
            <Alert className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
              <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
              <AlertDescription className="text-green-800 dark:text-green-200">
                Your LinkedIn account is connected and ready to post
              </AlertDescription>
            </Alert>
            
            {status.needsReconnect && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Your LinkedIn token needs to be refreshed. Please reconnect your account.
                </AlertDescription>
              </Alert>
            )}

            <Button 
              variant="outline" 
              onClick={() => disconnectMutation.mutate()}
              disabled={disconnectMutation.isPending}
              data-testid="button-disconnect-linkedin"
            >
              Disconnect LinkedIn
            </Button>
          </>
        ) : (
          <>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Connect your LinkedIn account to publish posts and schedule content
              </AlertDescription>
            </Alert>

            <Button 
              onClick={handleConnect} 
              className="w-full"
              data-testid="button-connect-linkedin"
            >
              <Linkedin className="h-4 w-4 mr-2" />
              Connect LinkedIn Account
            </Button>

            <p className="text-xs text-muted-foreground">
              You'll be redirected to LinkedIn to authorize this application. 
              We'll only access your profile and posting permissions.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
