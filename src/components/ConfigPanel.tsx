'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  Key, 
  CheckCircle2, 
  XCircle, 
  ExternalLink,
  Loader2 
} from 'lucide-react';

interface ConfigStatus {
  hasApiKey: boolean;
  model: string;
  provider: string;
}

export function ConfigPanel() {
  const [config, setConfig] = useState({
    apiKey: '',
    model: 'doubao-seed-1-8-251228',
  });
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState<ConfigStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const testConnection = async () => {
    setTesting(true);
    setError(null);
    
    try {
      const response = await fetch('/api/config/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setStatus(data.data);
      } else {
        setError(data.error || 'Connection test failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setTesting(false);
    }
  };

  const saveConfig = () => {
    localStorage.setItem('opendragon_config', JSON.stringify(config));
    alert('Config saved! Note: This is for demo only. Please set environment variables for production.');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Settings className="w-5 h-5" />
          AI Model Config
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Status */}
        {status && (
          <div className={`p-3 rounded-lg ${status.hasApiKey ? 'bg-green-50 dark:bg-green-950' : 'bg-yellow-50 dark:bg-yellow-950'}`}>
            <div className="flex items-center gap-2 mb-2">
              {status.hasApiKey ? (
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              ) : (
                <XCircle className="w-5 h-5 text-yellow-600" />
              )}
              <span className="font-medium text-sm">
                {status.hasApiKey ? 'Connected' : 'Not Configured'}
              </span>
            </div>
            {status.hasApiKey && (
              <div className="flex gap-2 text-xs text-muted-foreground">
                <Badge variant="secondary">{status.provider}</Badge>
                <Badge variant="outline">{status.model}</Badge>
              </div>
            )}
          </div>
        )}

        {/* API Key Input */}
        <div>
          <label className="text-sm font-medium mb-2 block">
            API Key <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2">
            <Input
              type="password"
              placeholder="Enter your API Key"
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
            />
            <Button variant="outline" size="icon" onClick={testConnection} disabled={testing}>
              {testing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Model Selection */}
        <div>
          <label className="text-sm font-medium mb-2 block">Model</label>
          <select
            className="w-full h-10 px-3 rounded-md border border-input bg-background"
            value={config.model}
            onChange={(e) => setConfig({ ...config, model: e.target.value })}
          >
            <optgroup label="Doubao Models (Recommended)">
              <option value="doubao-seed-1-8-251228">Doubao 1.8 - Agent Optimized (Default)</option>
              <option value="doubao-seed-2-0-pro-260215">Doubao 2.0 Pro - Complex Reasoning</option>
              <option value="doubao-seed-2-0-lite-260215">Doubao 2.0 Lite - Lightweight</option>
              <option value="doubao-seed-1-6-vision-250815">Doubao Vision - Image Understanding</option>
            </optgroup>
            <optgroup label="DeepSeek Models">
              <option value="deepseek-v3-2-251201">DeepSeek V3.2</option>
              <option value="deepseek-r1-250528">DeepSeek R1 - Research</option>
            </optgroup>
            <optgroup label="Kimi Models">
              <option value="kimi-k2-250905">Kimi K2 - Long Context</option>
              <option value="kimi-k2-5-260127">Kimi K2.5 - Most Powerful</option>
            </optgroup>
            <optgroup label="Other Models">
              <option value="glm-4-7-251222">GLM-4-7</option>
            </optgroup>
          </select>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950 text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button onClick={saveConfig} className="flex-1">
            <Key className="w-4 h-4 mr-2" />
            Save Config
          </Button>
        </div>

        {/* Help Links */}
        <div className="pt-3 border-t space-y-2">
          <p className="text-xs text-muted-foreground">Get API Key:</p>
          <div className="flex flex-wrap gap-2">
            <a
              href="https://www.coze.cn/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              Coze Platform <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://platform.deepseek.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              DeepSeek <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
