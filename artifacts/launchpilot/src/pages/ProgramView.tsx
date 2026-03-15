import { Header } from "@/components/layout/Header";
import { StatusBar } from "@/components/layout/StatusBar";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { WorkspacePanel } from "@/components/workspace/WorkspacePanel";

export default function ProgramView() {
  return (
    <div className="h-screen w-full flex flex-col bg-slate-950 overflow-hidden font-sans text-slate-200 selection:bg-blue-500/30">
      <Header />
      
      <main className="flex-1 flex overflow-hidden">
        <ChatPanel />
        <WorkspacePanel />
      </main>
      
      <StatusBar />
    </div>
  );
}
