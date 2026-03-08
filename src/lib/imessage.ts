/**
 * OpenDragon iMessage 
 *  BlueBubbles API  AppleScript  iMessage 
 */

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// ==================== iMessage  ====================

export interface IMessageConfig {
  // BlueBubbles （）
  blueBubbles?: {
    serverUrl: string;    // BlueBubbles 
    password: string;     // BlueBubbles 
  };
  
  // AppleScript （ macOS）
  appleScript?: {
    enabled: boolean;
  };
  
  // 
  allowedContacts?: string[];  // 
  autoReply?: boolean;         // 
}

// ==================== BlueBubbles API ====================

export class BlueBubblesClient {
  private serverUrl: string;
  private password: string;
  
  constructor(serverUrl: string, password: string) {
    this.serverUrl = serverUrl.replace(/\/$/, '');
    this.password = password;
  }
  
  /**
   *  iMessage
   */
  async sendMessage(address: string, message: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${this.serverUrl}/api/v1/message/text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${Buffer.from(`:${this.password}`).toString('base64')}`,
        },
        body: JSON.stringify({
          addresses: [address],
          text: message,
          method: 'private-api',
        }),
      });
      
      const data = await response.json();
      
      if (data.status === 200) {
        return { success: true };
      } else {
        return { success: false, error: data.message || '' };
      }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '' };
    }
  }
  
  /**
   * 
   */
  async getRecentMessages(limit: number = 10): Promise<any[]> {
    try {
      const response = await fetch(`${this.serverUrl}/api/v1/chat/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${Buffer.from(`:${this.password}`).toString('base64')}`,
        },
        body: JSON.stringify({
          limit,
          sort: 'lastMessage',
          with: ['lastMessage'],
        }),
      });
      
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error(':', error);
      return [];
    }
  }
  
  /**
   * （）
   */
  startPolling(callback: (message: any) => void, interval: number = 5000): NodeJS.Timeout {
    let lastMessageDate = new Date();
    
    return setInterval(async () => {
      try {
        const messages = await this.getRecentMessages(1);
        if (messages.length > 0) {
          const latestMessage = messages[0].lastMessage;
          const messageDate = new Date(latestMessage.dateCreated);
          
          if (messageDate > lastMessageDate) {
            lastMessageDate = messageDate;
            callback({
              from: latestMessage.address,
              text: latestMessage.text,
              date: messageDate,
            });
          }
        }
      } catch (error) {
        console.error(':', error);
      }
    }, interval);
  }
}

// ==================== AppleScript API（ macOS）====================

export class AppleScriptIMessage {
  /**
   *  iMessage（ AppleScript）
   */
  async sendMessage(address: string, message: string): Promise<{ success: boolean; error?: string }> {
    try {
      const escapedMessage = message.replace(/"/g, '\\"').replace(/'/g, "\\'");
      const escapedAddress = address.replace(/"/g, '\\"');
      
      await execAsync(`
        osascript -e '
        tell application "Messages"
          set targetService to 1st service whose service type = iMessage
          set targetBuddy to buddy "${escapedAddress}" of targetService
          send "${escapedMessage}" to targetBuddy
        end tell
        '
      `);
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'AppleScript ' };
    }
  }
  
  /**
   * （ AppleScript）
   */
  async getRecentMessages(): Promise<any[]> {
    try {
      const { stdout } = await execAsync(`
        osascript -e '
        tell application "Messages"
          set output to ""
          set targetService to 1st service whose service type = iMessage
          repeat with theChat in chats of targetService
            set theMessages to messages of theChat
            repeat with theMessage in theMessages
              set output to output & sender of theMessage & "|" & content of theMessage & "|" & date received of theMessage & linefeed
            end repeat
          end repeat
          return output
        end tell
        '
      `);
      
      const messages = stdout.trim().split('\n').map(line => {
        const parts = line.split('|');
        return {
          sender: parts[0],
          content: parts[1],
          date: parts[2],
        };
      });
      
      return messages;
    } catch (error) {
      console.error(':', error);
      return [];
    }
  }
}

// ====================  iMessage  ====================

export class IMessageClient {
  private config: IMessageConfig;
  private blueBubblesClient?: BlueBubblesClient;
  private appleScriptClient?: AppleScriptIMessage;
  private pollingInterval?: NodeJS.Timeout;
  
  constructor(config: IMessageConfig) {
    this.config = config;
    
    if (config.blueBubbles) {
      this.blueBubblesClient = new BlueBubblesClient(
        config.blueBubbles.serverUrl,
        config.blueBubbles.password
      );
    }
    
    if (config.appleScript?.enabled && process.platform === 'darwin') {
      this.appleScriptClient = new AppleScriptIMessage();
    }
  }
  
  /**
   * 
   */
  async send(to: string, message: string): Promise<{ success: boolean; error?: string }> {
    //  BlueBubbles
    if (this.blueBubblesClient) {
      return this.blueBubblesClient.sendMessage(to, message);
    }
    
    //  AppleScript
    if (this.appleScriptClient) {
      return this.appleScriptClient.sendMessage(to, message);
    }
    
    return { success: false, error: ' iMessage ' };
  }
  
  /**
   * 
   */
  startListening(callback: (message: { from: string; text: string; date: Date }) => void): void {
    if (this.blueBubblesClient) {
      this.pollingInterval = this.blueBubblesClient.startPolling(callback);
    } else if (this.appleScriptClient) {
      // AppleScript 
      console.log('AppleScript （）');
    }
  }
  
  /**
   * 
   */
  stopListening(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }
  }
}

// ====================  ====================

export const createIMessageClient = (config: IMessageConfig): IMessageClient => {
  return new IMessageClient(config);
};
