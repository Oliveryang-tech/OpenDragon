import type { Metadata } from 'next';
import { ChatInterface } from '@/components/ChatInterface';
import { SkillList } from '@/components/SkillList';
import { StatsCard } from '@/components/StatsCard';
import { ConfigPanel } from '@/components/ConfigPanel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Flame, Github, Zap, Settings, Terminal, CheckCircle2, AlertTriangle, ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'OpenDragon - AI Autonomous Evolution Framework',
  description: 'OpenDragon - Minimal framework + AI autonomous evolution, unlimited possibilities through Skills',
};

async function getSetupStatus() {
  'use server';
  
  try {
    const { readFile, access } = await import('fs/promises');
    const { constants } = await import('fs');
    const path = await import('path');
    
    const projectRoot = process.env.COZE_WORKSPACE_PATH || process.cwd();
    const setupJsonPath = path.join(projectRoot, 'setup.json');
    
    try {
      await access(setupJsonPath, constants.R_OK);
      const content = await readFile(setupJsonPath, 'utf-8');
      return JSON.parse(content);
    } catch {
      return { completed: false };
    }
  } catch {
    return { completed: false };
  }
}

export default async function Home() {
  const setupStatus = await getSetupStatus();
  const isSetupComplete = setupStatus?.completed === true;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                OpenDragon
              </h1>
              <p className="text-xs text-muted-foreground">AI Autonomous Evolution</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {isSetupComplete ? (
              <Badge variant="default" className="hidden sm:flex items-center gap-1 bg-green-500/10 text-green-600 border-green-500/20">
                <CheckCircle2 className="w-3 h-3" />
                Configured
              </Badge>
            ) : (
              <Badge variant="destructive" className="hidden sm:flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                Not Configured
              </Badge>
            )}
            <Badge variant="secondary" className="hidden sm:flex items-center gap-1">
              <Zap className="w-3 h-3" />
              Skill Driven
            </Badge>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Setup Warning */}
        {!isSetupComplete && (
          <Card className="mb-6 border-yellow-500/50 bg-yellow-500/5">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center">
                  <Sparkles className="w-7 h-7 text-yellow-500" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-2 text-yellow-600">
                    Welcome to OpenDragon!
                  </h2>
                  <p className="text-muted-foreground mb-4">
                    Initial setup not detected. Let us help you configure AI models and remote communication.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link href="/setup">
                      <Button size="lg" className="gap-2">
                        Start Setup
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Button variant="outline" size="lg" asChild>
                      <Link href="https://github.com" target="_blank">
                        View Docs
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Setup Complete Info */}
        {isSetupComplete && (
          <Card className="mb-6 bg-gradient-to-r from-green-500/10 via-emerald-500/10 to-teal-500/10 border-green-500/20">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-2">
                    OpenDragon Ready
                  </h2>
                  <p className="text-muted-foreground mb-3">
                    Based on OpenClaw philosophy: <strong>Minimal framework + AI autonomous evolution</strong>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="border-green-500/30">
                      {setupStatus.aiModelType === 'local' ? 'Local Model' : 'Cloud Model'}
                    </Badge>
                    <Badge variant="outline" className="border-green-500/30">
                      {setupStatus.aiModelName || 'AI Configured'}
                    </Badge>
                    {setupStatus.iMessageEnabled && (
                      <Badge variant="outline" className="border-green-500/30">
                        iMessage Enabled
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Card */}
        <div className="mb-6">
          <StatsCard />
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chat Interface */}
          <div className="lg:col-span-2">
            {isSetupComplete ? (
              <ChatInterface />
            ) : (
              <Card className="h-[600px] flex items-center justify-center">
                <CardContent className="text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center">
                    <Settings className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Please Complete Setup</h3>
                    <p className="text-muted-foreground text-sm mb-4">
                      Configure AI model to start chatting
                    </p>
                    <Link href="/setup">
                      <Button>
                        Go to Setup
                        <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Config Panel */}
            <ConfigPanel />
            
            {/* Skill List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Available Skills
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SkillList />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
