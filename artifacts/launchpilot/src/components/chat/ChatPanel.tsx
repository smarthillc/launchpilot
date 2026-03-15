import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, SquareSquare, AlertCircle, Loader2 } from "lucide-react";
import { useChatStream } from "@/hooks/use-chat-stream";
import { useWorkspaceStore } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function ChatPanel() {
  const programId = useWorkspaceStore(s => s.selectedProgramId);
  const [input, setInput] = useState("");
  const { messages, sendMessage, isStreaming, stopStreaming, error } = useChatStream(programId);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    sendMessage(input);
    setInput("");
  };

  if (!programId) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-900 border-r border-slate-800 text-slate-500 p-8 text-center">
        <p>Select a program from the header to start chatting with LaunchPilot.</p>
      </div>
    );
  }

  return (
    <div className="w-[400px] flex flex-col bg-slate-900 border-r border-slate-800 h-full relative z-10 shadow-2xl shadow-black">
      {/* Chat Header */}
      <div className="h-14 border-b border-slate-800 flex items-center px-4 bg-slate-900/50 backdrop-blur-md shrink-0">
        <Bot className="w-5 h-5 text-blue-500 mr-2" />
        <h2 className="font-semibold text-slate-200">LaunchPilot Agent</h2>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
        {messages.length === 0 && (
          <div className="text-center text-slate-500 mt-10 space-y-4">
            <Bot className="w-12 h-12 mx-auto text-slate-700" />
            <p>I'm your APQP assistant. Ask me about tooling status, suppliers, or process readiness.</p>
            <div className="flex flex-col gap-2 mt-4">
              <button onClick={() => setInput("What's the overall health of this program?")} className="text-xs bg-slate-800 hover:bg-slate-700 py-2 px-3 rounded-lg text-left transition-colors text-slate-300">"What's the overall health of this program?"</button>
              <button onClick={() => setInput("Show me BOM items that are MAKE parts.")} className="text-xs bg-slate-800 hover:bg-slate-700 py-2 px-3 rounded-lg text-left transition-colors text-slate-300">"Show me BOM items that are MAKE parts."</button>
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => {
            // Strip out <workspace_action> tags for display
            const displayContent = msg.content?.replace(/<workspace_action>[\s\S]*?<\/workspace_action>/g, '').trim() || '';
            const isActionOnly = msg.role === 'assistant' && msg.content?.includes('<workspace_action>') && !displayContent;

            if (isActionOnly) return null; // Don't show empty boxes if it was just an action

            return (
              <motion.div
                key={msg.id || idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-3 max-w-[90%]",
                  msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                  msg.role === "user" ? "bg-blue-600 text-white" : "bg-slate-800 text-blue-400 border border-blue-900/50"
                )}>
                  {msg.role === "user" ? <User size={16} /> : <Bot size={18} />}
                </div>
                
                <div className={cn(
                  "rounded-2xl px-4 py-3 text-sm shadow-sm",
                  msg.role === "user" 
                    ? "bg-blue-600 text-white rounded-tr-none" 
                    : "bg-slate-800/80 text-slate-200 rounded-tl-none border border-slate-700/50"
                )}>
                  <div className="whitespace-pre-wrap leading-relaxed">
                    {displayContent || (isStreaming && idx === messages.length - 1 ? <Loader2 className="w-4 h-4 animate-spin text-slate-400" /> : null)}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm flex items-start gap-2">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-900 border-t border-slate-800 shrink-0">
        <form onSubmit={handleSubmit} className="relative flex items-end shadow-lg shadow-black/20">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Ask LaunchPilot..."
            className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-4 pr-12 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 resize-none min-h-[52px] max-h-[150px]"
            rows={1}
          />
          {isStreaming ? (
            <button
              type="button"
              onClick={stopStreaming}
              className="absolute right-2 bottom-2 p-2 text-slate-400 hover:text-red-400 transition-colors"
            >
              <SquareSquare className="w-5 h-5 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="absolute right-2 bottom-2 p-2 text-blue-500 hover:text-blue-400 disabled:opacity-50 disabled:hover:text-blue-500 transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          )}
        </form>
        <p className="text-[10px] text-slate-500 text-center mt-2">
          LaunchPilot AI can control the workspace and query program data.
        </p>
      </div>
    </div>
  );
}
