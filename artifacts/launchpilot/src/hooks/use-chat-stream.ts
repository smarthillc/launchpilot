import { useState, useRef, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useWorkspaceStore } from '@/lib/store';
import type { ChatMessage } from '@workspace/api-client-react';

export function useChatStream(programId: number | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const executeWorkspaceAction = useWorkspaceStore(s => s.executeWorkspaceAction);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Initial fetch of history
  useEffect(() => {
    if (!programId) return;
    
    fetch(`/api/programs/${programId}/chat`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setMessages(data);
        }
      })
      .catch(err => console.error("Failed to fetch chat history", err));
  }, [programId]);

  const sendMessage = async (content: string) => {
    if (!programId || !content.trim()) return;

    // Add user message optimistically
    const userMsg: ChatMessage = {
      id: Date.now(),
      programId,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };

    // Add empty assistant message to stream into
    const assistantMsgId = Date.now() + 1;
    const initialAssistantMsg: ChatMessage = {
      id: assistantMsgId,
      programId,
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMsg, initialAssistantMsg]);
    setIsStreaming(true);
    setError(null);

    abortControllerRef.current = new AbortController();

    try {
      const res = await fetch(`/api/programs/${programId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content }),
        signal: abortControllerRef.current.signal,
      });

      if (!res.ok) throw new Error('Failed to send message');
      if (!res.body) throw new Error('No response body');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.replace('data: ', '').trim();
            if (!dataStr) continue;

            try {
              const data = JSON.parse(dataStr);
              if (data.done) {
                // Done streaming
                break;
              }
              if (data.content) {
                assistantContent += data.content;
                setMessages(prev => prev.map(m => 
                  m.id === assistantMsgId ? { ...m, content: assistantContent } : m
                ));
              }
            } catch (e) {
              console.error("Failed to parse SSE JSON", dataStr, e);
            }
          }
        }
      }

      // Check for workspace action in the final content
      const actionRegex = /<workspace_action>([\s\S]*?)<\/workspace_action>/;
      const match = assistantContent.match(actionRegex);
      
      if (match && match[1]) {
        try {
          const actionData = JSON.parse(match[1]);
          executeWorkspaceAction(actionData);
          
          // Invalidate relevant queries if data might have changed
          queryClient.invalidateQueries({ queryKey: [`/api/programs/${programId}`] });
        } catch (e) {
          console.error("Failed to parse workspace action JSON", e);
        }
      }

    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        console.log('Stream aborted');
      } else {
        setError(err instanceof Error ? err.message : 'An error occurred');
        console.error(err);
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const stopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  return { messages, sendMessage, isStreaming, stopStreaming, error };
}
