import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { LinkedinIcon, CheckCircle2, AlertCircle } from "lucide-react";

export default function Settings() {
  const [isLinkedInConnected, setIsLinkedInConnected] = useState(false);
  const [autoSchedule, setAutoSchedule] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  
  //todo: remove mock functionality
  const handleConnectLinkedIn = () => {
    console.log('Connect LinkedIn');
    setIsLinkedInConnected(true);
  };

  const handleDisconnectLinkedIn = () => {
    console.log('Disconnect LinkedIn');
    setIsLinkedInConnected(false);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-settings-title">Settings</h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your account information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src="" alt="Profile" />
              <AvatarFallback className="text-lg">JD</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="font-semibold">John Doe</h3>
              <p className="text-sm text-muted-foreground">john.doe@example.com</p>
            </div>
            <Button variant="outline" size="sm">Change Photo</Button>
          </div>
          
          <Separator />
          
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" defaultValue="John Doe" data-testid="input-name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" defaultValue="john.doe@example.com" data-testid="input-email" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>LinkedIn Connection</CardTitle>
          <CardDescription>Connect your LinkedIn account to publish posts</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLinkedInConnected ? (
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500">
                  <LinkedinIcon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold">LinkedIn Connected</h4>
                    <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Active
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">john-doe</p>
                </div>
              </div>
              <Button variant="outline" onClick={handleDisconnectLinkedIn} data-testid="button-disconnect-linkedin">
                Disconnect
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between p-4 border rounded-lg border-dashed">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                  <LinkedinIcon className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold">LinkedIn Not Connected</h4>
                    <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Required
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">Connect to publish posts</p>
                </div>
              </div>
              <Button onClick={handleConnectLinkedIn} data-testid="button-connect-linkedin">
                <LinkedinIcon className="h-4 w-4 mr-2" />
                Connect LinkedIn
              </Button>
            </div>
          )}
          
          <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground">
            <p className="font-medium mb-1">Permissions we'll request:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Read your profile information</li>
              <li>Create posts on your behalf</li>
              <li>View post analytics</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preferences</CardTitle>
          <CardDescription>Customize your experience</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Auto-schedule posts</Label>
              <p className="text-sm text-muted-foreground">
                Automatically schedule posts at optimal times
              </p>
            </div>
            <Switch 
              checked={autoSchedule} 
              onCheckedChange={setAutoSchedule}
              data-testid="switch-auto-schedule"
            />
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Email notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive updates about your posts and analytics
              </p>
            </div>
            <Switch 
              checked={emailNotifications} 
              onCheckedChange={setEmailNotifications}
              data-testid="switch-email-notifications"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Subscription</CardTitle>
          <CardDescription>Manage your plan and billing</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg border border-primary/20">
            <div>
              <h4 className="font-semibold">Free Plan</h4>
              <p className="text-sm text-muted-foreground">3 personas, 20 posts/week</p>
            </div>
            <Button data-testid="button-upgrade">Upgrade to Pro</Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3 pt-4">
        <Button variant="outline">Cancel</Button>
        <Button data-testid="button-save-settings">Save Changes</Button>
      </div>
    </div>
  );
}
