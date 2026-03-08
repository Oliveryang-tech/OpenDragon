'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Cpu, HardDrive, MemoryStick, Check, X, ArrowRight, ArrowLeft, 
  RefreshCw, Zap, Cloud, Server, MessageSquare, Terminal,
  ExternalLink, Info, AlertTriangle, Sparkles
} from 'lucide-react';

// Step definitions
const STEPS = [
  { id: 'welcome', title: 'Welcome', description: 'Start setting up OpenDragon' },
  { id: 'system', title: 'System Check', description: 'Detect your computer specs' },
  { id: 'ai-model', title: 'AI Model', description: 'Choose AI model source' },
  { id: 'imessage', title: 'iMessage', description: 'Configure remote messaging (optional)' },
  { id: 'complete', title: 'Complete', description: 'Start using OpenDragon' },
];

// Local model recommendations
const LOCAL_MODELS = [
  {
    id: 'ollama-llama3.2',
    name: 'Llama 3.2 (Recommended)',
    ram: '8GB',
    storage: '4.5GB',
    description: 'Balanced performance and resource usage, suitable for most tasks',
    recommended: true,
    installCmd: 'ollama pull llama3.2',
  },
  {
    id: 'ollama-llama3.1',
    name: 'Llama 3.1 8B',
    ram: '16GB',
    storage: '4.7GB',
    description: 'Stronger reasoning, needs more memory',
    recommended: false,
    installCmd: 'ollama pull llama3.1:8b',
  },
  {
    id: 'ollama-qwen2.5',
    name: 'Qwen 2.5 7B',
    ram: '16GB',
    storage: '4.4GB',
    description: 'Excellent Chinese capability, great for Chinese conversations',
    recommended: false,
    installCmd: 'ollama pull qwen2.5:7b',
  },
  {
    id: 'ollama-deepseek-coder',
    name: 'DeepSeek Coder 6.7B',
    ram: '16GB',
    storage: '3.8GB',
    description: 'Powerful coding ability, ideal for programming tasks',
    recommended: false,
    installCmd: 'ollama pull deepseek-coder:6.7b',
  },
  {
    id: 'ollama-phi3',
    name: 'Phi-3 Mini',
    ram: '6GB',
    storage: '2.2GB',
    description: 'Lightweight model, suitable for low-spec computers',
    recommended: false,
    installCmd: 'ollama pull phi3',
  },
];

// Cloud API models
const CLOUD_MODELS = [
  {
    id: 'deepseek',
    name: 'DeepSeek',
    description: 'Great value, strong reasoning',
    apiKeyUrl: 'https://platform.deepseek.com/',
    price: '$0.001/1K tokens',
    envKey: 'DEEPSEEK_API_KEY',
    baseURL: 'https://api.deepseek.com',
  },
  {
    id: 'kimi',
    name: 'Kimi (Moonshot)',
    description: 'Ultra-long context, great for long documents',
    apiKeyUrl: 'https://moonshot.cn/',
    price: '$0.008/1K tokens',
    envKey: 'KIMI_API_KEY',
    baseURL: 'https://api.moonshot.cn',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'GPT series models',
    apiKeyUrl: 'https://platform.openai.com/',
    price: '$0.0015/1K tokens',
    envKey: 'OPENAI_API_KEY',
    baseURL: 'https://api.openai.com',
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    description: 'Claude series models',
    apiKeyUrl: 'https://console.anthropic.com/',
    price: '$0.003/1K tokens',
    envKey: 'ANTHROPIC_API_KEY',
    baseURL: 'https://api.anthropic.com',
  },
  {
    id: 'zhipu',
    name: 'Zhipu AI (GLM)',
    description: 'Chinese model, strong Chinese capability',
    apiKeyUrl: 'https://open.bigmodel.cn/',
    price: '$0.007/1K tokens',
    envKey: 'ZHIPU_API_KEY',
    baseURL: 'https://open.bigmodel.cn',
  },
];

interface SystemInfo {
  platform: string;
  cpuCores: number;
  totalMemory: number; // GB
  freeMemory: number; // GB
  totalDisk: number; // GB
  freeDisk: number; // GB
  gpu?: string;
  canRunLocal: boolean;
  recommendedModel?: string;
}

export default function SetupPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // AI 
  const [aiModelType, setAiModelType] = useState<'local' | 'cloud'>('local');
  const [selectedLocalModel, setSelectedLocalModel] = useState('ollama-llama3.2');
  const [selectedCloudModel, setSelectedCloudModel] = useState('deepseek');
  const [cloudApiKey, setCloudApiKey] = useState('');
  
  // iMessage 
  const [imessageEnabled, setImessageEnabled] = useState(false);
  const [imessageMethod, setImessageMethod] = useState<'applescript' | 'bluebubbles'>('applescript');
  const [bluebubblesUrl, setBluebubblesUrl] = useState('');
  const [bluebubblesPassword, setBluebubblesPassword] = useState('');

  // 
  const detectSystem = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/setup/system');
      const data = await response.json();
      
      if (data.success) {
        setSystemInfo(data.data);
        // 
        if (data.data.freeMemory >= 16) {
          setSelectedLocalModel('ollama-llama3.1');
        } else if (data.data.freeMemory >= 6) {
          setSelectedLocalModel('ollama-llama3.2');
        } else {
          setSelectedLocalModel('ollama-phi3');
        }
      } else {
        setError(data.error || '');
      }
    } catch (err) {
      setError('');
    } finally {
      setLoading(false);
    }
  };

  // 
  const saveConfig = async () => {
    setLoading(true);
    try {
      const config: Record<string, string> = {};
      
      if (aiModelType === 'local') {
        const model = LOCAL_MODELS.find(m => m.id === selectedLocalModel);
        config.AI_MODEL_TYPE = 'local';
        config.AI_MODEL_NAME = model?.name || 'Llama 3.2';
        config.AI_MODEL_ID = selectedLocalModel;
      } else {
        const model = CLOUD_MODELS.find(m => m.id === selectedCloudModel);
        config.AI_MODEL_TYPE = 'cloud';
        config.AI_PROVIDER = selectedCloudModel;
        config[model?.envKey || 'API_KEY'] = cloudApiKey;
        if (model?.baseURL) {
          config.AI_BASE_URL = model.baseURL;
        }
      }
      
      if (imessageEnabled) {
        config.IMESSAGE_ENABLED = 'true';
        config.IMESSAGE_METHOD = imessageMethod;
        if (imessageMethod === 'bluebubbles') {
          config.BLUEBUBBLES_URL = bluebubblesUrl;
          config.BLUEBUBBLES_PASSWORD = bluebubblesPassword;
        }
      }
      
      const response = await fetch('/api/setup/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      
      const data = await response.json();
      if (data.success) {
        setCurrentStep(currentStep + 1);
      } else {
        setError(data.error || '');
      }
    } catch (err) {
      setError('');
    } finally {
      setLoading(false);
    }
  };

  // 
  const nextStep = () => {
    if (currentStep === 1 && !systemInfo) {
      detectSystem();
      return;
    }
    if (currentStep === 4) {
      saveConfig();
      return;
    }
    setCurrentStep(currentStep + 1);
  };

  // 
  const prevStep = () => {
    setCurrentStep(Math.max(0, currentStep - 1));
  };

  // 
  const renderStepContent = () => {
    switch (STEPS[currentStep].id) {
      case 'welcome':
        return (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
                <Sparkles className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-2xl font-bold"> OpenDragon</h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                OpenDragon  AI ，、。
                ！
              </p>
            </div>
            
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="border-primary/20">
                <CardHeader className="pb-3">
                  <Zap className="w-8 h-8 text-primary mb-2" />
                  <CardTitle className="text-lg"> AI</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                   Ollama ，，
                </CardContent>
              </Card>
              
              <Card className="border-primary/20">
                <CardHeader className="pb-3">
                  <Cloud className="w-8 h-8 text-primary mb-2" />
                  <CardTitle className="text-lg"> AI</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                   DeepSeek、Kimi、OpenAI 
                </CardContent>
              </Card>
              
              <Card className="border-primary/20">
                <CardHeader className="pb-3">
                  <MessageSquare className="w-8 h-8 text-primary mb-2" />
                  <CardTitle className="text-lg"></CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                   iMessage ，
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case 'system':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2"></h2>
              <p className="text-muted-foreground">
                ， AI 
              </p>
            </div>
            
            {!systemInfo && !loading && (
              <div className="flex justify-center py-8">
                <Button onClick={detectSystem} size="lg">
                  <Cpu className="mr-2 h-5 w-5" />
                  
                </Button>
              </div>
            )}
            
            {loading && (
              <div className="flex flex-col items-center justify-center py-8 space-y-4">
                <RefreshCw className="h-12 w-12 animate-spin text-primary" />
                <p className="text-muted-foreground">...</p>
              </div>
            )}
            
            {systemInfo && (
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">CPU </CardTitle>
                      <Cpu className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{systemInfo.cpuCores} </div>
                      <p className="text-xs text-muted-foreground">
                        {systemInfo.cpuCores >= 8 ? '✅ ' : '⚠️ '}
                      </p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium"></CardTitle>
                      <MemoryStick className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{systemInfo.freeMemory.toFixed(1)} GB</div>
                      <p className="text-xs text-muted-foreground">
                         {systemInfo.totalMemory} GB
                      </p>
                      <Progress 
                        value={(systemInfo.freeMemory / systemInfo.totalMemory) * 100} 
                        className="mt-2 h-1"
                      />
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium"></CardTitle>
                      <HardDrive className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{systemInfo.freeDisk.toFixed(0)} GB</div>
                      <p className="text-xs text-muted-foreground">
                         {systemInfo.totalDisk} GB
                      </p>
                      <Progress 
                        value={(systemInfo.freeDisk / systemInfo.totalDisk) * 100} 
                        className="mt-2 h-1"
                      />
                    </CardContent>
                  </Card>
                </div>
                
                {systemInfo.gpu && (
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle> GPU</AlertTitle>
                    <AlertDescription>{systemInfo.gpu}</AlertDescription>
                  </Alert>
                )}
                
                <Alert className={systemInfo.canRunLocal ? "border-green-500/50 bg-green-500/10" : "border-yellow-500/50 bg-yellow-500/10"}>
                  {systemInfo.canRunLocal ? (
                    <>
                      <Check className="h-4 w-4 text-green-500" />
                      <AlertTitle className="text-green-500"></AlertTitle>
                      <AlertDescription>
                         AI 。 {LOCAL_MODELS.find(m => m.id === selectedLocalModel)?.name}。
                      </AlertDescription>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                      <AlertTitle className="text-yellow-500"></AlertTitle>
                      <AlertDescription>
                        ， API 。
                      </AlertDescription>
                    </>
                  )}
                </Alert>
              </div>
            )}
            
            {error && (
              <Alert variant="destructive">
                <X className="h-4 w-4" />
                <AlertTitle></AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </div>
        );

      case 'ai-model':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2"> AI </h2>
              <p className="text-muted-foreground">
                ， API 
              </p>
            </div>
            
            <Tabs value={aiModelType} onValueChange={(v) => setAiModelType(v as 'local' | 'cloud')}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="local" className="flex items-center gap-2">
                  <Server className="h-4 w-4" />
                  
                </TabsTrigger>
                <TabsTrigger value="cloud" className="flex items-center gap-2">
                  <Cloud className="h-4 w-4" />
                   API
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="local" className="space-y-4 mt-4">
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertTitle> Ollama</AlertTitle>
                  <AlertDescription className="flex items-center gap-2">
                    <span></span>
                    <a href="https://ollama.com/download" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                      ollama.com
                    </a>
                    <span></span>
                  </AlertDescription>
                </Alert>
                
                <RadioGroup value={selectedLocalModel} onValueChange={setSelectedLocalModel}>
                  {LOCAL_MODELS.map((model) => (
                    <div key={model.id} className="flex items-start space-x-3 space-y-0">
                      <RadioGroupItem value={model.id} id={model.id} />
                      <div className="grid gap-1.5 leading-none w-full">
                        <Label htmlFor={model.id} className="flex items-center gap-2">
                          {model.name}
                          {model.recommended && <Badge variant="secondary"></Badge>}
                        </Label>
                        <p className="text-sm text-muted-foreground">{model.description}</p>
                        <div className="flex gap-4 text-xs text-muted-foreground">
                          <span>: {model.ram}</span>
                          <span>: {model.storage}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
                
                <Card className="bg-muted/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Terminal className="h-4 w-4" />
                      
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <code className="text-sm bg-background p-2 rounded block">
                      {LOCAL_MODELS.find(m => m.id === selectedLocalModel)?.installCmd}
                    </code>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="cloud" className="space-y-4 mt-4">
                <RadioGroup value={selectedCloudModel} onValueChange={setSelectedCloudModel}>
                  {CLOUD_MODELS.map((model) => (
                    <div key={model.id} className="flex items-start space-x-3 space-y-0">
                      <RadioGroupItem value={model.id} id={model.id} />
                      <div className="grid gap-1.5 leading-none w-full">
                        <Label htmlFor={model.id} className="flex items-center gap-2">
                          {model.name}
                          <span className="text-xs text-muted-foreground">{model.price}</span>
                        </Label>
                        <p className="text-sm text-muted-foreground">{model.description}</p>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
                
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <ExternalLink className="h-4 w-4" />
                      API Key 
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2 text-sm">
                      <span> API Key:</span>
                      <a 
                        href={CLOUD_MODELS.find(m => m.id === selectedCloudModel)?.apiKeyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline"
                      >
                        {CLOUD_MODELS.find(m => m.id === selectedCloudModel)?.apiKeyUrl}
                      </a>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="apiKey">API Key</Label>
                      <Input
                        id="apiKey"
                        type="password"
                        placeholder=" API Key"
                        value={cloudApiKey}
                        onChange={(e) => setCloudApiKey(e.target.value)}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        );

      case 'imessage':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">iMessage </h2>
              <p className="text-muted-foreground">
                 iMessage ，
              </p>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label> iMessage </Label>
                <p className="text-sm text-muted-foreground">
                   iMessage 
                </p>
              </div>
              <Button
                variant={imessageEnabled ? "default" : "outline"}
                onClick={() => setImessageEnabled(!imessageEnabled)}
              >
                {imessageEnabled ? '' : ''}
              </Button>
            </div>
            
            {imessageEnabled && (
              <div className="space-y-4">
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertTitle>iMessage </AlertTitle>
                  <AlertDescription>
                    macOS  AppleScript  iMessage， BlueBubbles 
                  </AlertDescription>
                </Alert>
                
                <RadioGroup value={imessageMethod} onValueChange={(v) => setImessageMethod(v as 'applescript' | 'bluebubbles')}>
                  <div className="flex items-start space-x-3 space-y-0">
                    <RadioGroupItem value="applescript" id="applescript" />
                    <div className="grid gap-1.5 leading-none">
                      <Label htmlFor="applescript">AppleScript（）</Label>
                      <p className="text-sm text-muted-foreground">
                         macOS ，
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 space-y-0">
                    <RadioGroupItem value="bluebubbles" id="bluebubbles" />
                    <div className="grid gap-1.5 leading-none">
                      <Label htmlFor="bluebubbles">BlueBubbles</Label>
                      <p className="text-sm text-muted-foreground">
                         BlueBubbles ，
                      </p>
                    </div>
                  </div>
                </RadioGroup>
                
                {imessageMethod === 'bluebubbles' && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">BlueBubbles </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="bbUrl"></Label>
                        <Input
                          id="bbUrl"
                          placeholder="http://your-server:1234"
                          value={bluebubblesUrl}
                          onChange={(e) => setBluebubblesUrl(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="bbPassword"></Label>
                        <Input
                          id="bbPassword"
                          type="password"
                          placeholder="BlueBubbles "
                          value={bluebubblesPassword}
                          onChange={(e) => setBluebubblesPassword(e.target.value)}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                         BlueBubbles 。
                        <a href="https://bluebubbles.app/" target="_blank" rel="noopener noreferrer" className="text-primary underline ml-1">
                          bluebubbles.app
                        </a>
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
            
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle></AlertTitle>
              <AlertDescription>
                 iMessage ，，
              </AlertDescription>
            </Alert>
          </div>
        );

      case 'complete':
        return (
          <div className="space-y-6 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500/10 mb-4">
              <Check className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold">！</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              OpenDragon 。 AI 。
            </p>
            
            <div className="grid gap-4 md:grid-cols-2 max-w-lg mx-auto">
              <Card>
                <CardContent className="pt-6">
                  <Zap className="h-8 w-8 text-primary mx-auto mb-2" />
                  <h3 className="font-semibold">AI </h3>
                  <p className="text-sm text-muted-foreground">
                    {aiModelType === 'local' 
                      ? LOCAL_MODELS.find(m => m.id === selectedLocalModel)?.name
                      : CLOUD_MODELS.find(m => m.id === selectedCloudModel)?.name}
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <MessageSquare className="h-8 w-8 text-primary mx-auto mb-2" />
                  <h3 className="font-semibold">iMessage</h3>
                  <p className="text-sm text-muted-foreground">
                    {imessageEnabled ? (imessageMethod === 'applescript' ? 'AppleScript' : 'BlueBubbles') : ''}
                  </p>
                </CardContent>
              </Card>
            </div>
            
            <Button size="lg" onClick={() => window.location.href = '/'}>
               OpenDragon
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">OpenDragon</span>
          </div>
          <Badge variant="outline"></Badge>
        </div>
      </header>

      {/* Progress */}
      <div className="container py-4">
        <div className="flex items-center justify-between mb-2">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full border-2 text-sm font-medium ${
                  index < currentStep
                    ? 'bg-primary border-primary text-primary-foreground'
                    : index === currentStep
                    ? 'border-primary text-primary'
                    : 'border-muted text-muted-foreground'
                }`}
              >
                {index < currentStep ? <Check className="h-4 w-4" /> : index + 1}
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={`w-20 h-0.5 mx-2 ${
                    index < currentStep ? 'bg-primary' : 'bg-muted'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          {STEPS.map((step) => (
            <span key={step.id} className="w-20 text-center">{step.title}</span>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 container py-8">
        <Card className="max-w-3xl mx-auto">
          <CardContent className="pt-6">
            {renderStepContent()}
          </CardContent>
          <CardFooter className="flex justify-between border-t pt-6">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 0 || currentStep === STEPS.length - 1}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              
            </Button>
            <Button
              onClick={nextStep}
              disabled={loading || currentStep === STEPS.length - 1}
            >
              {loading ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  ...
                </>
              ) : currentStep === STEPS.length - 2 ? (
                <>
                  
                  <Check className="ml-2 h-4 w-4" />
                </>
              ) : (
                <>
                  
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
