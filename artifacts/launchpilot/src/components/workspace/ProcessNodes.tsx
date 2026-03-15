import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Settings, Search, Truck, Box, Clock, RefreshCw, HelpCircle, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface NodeWrapperProps {
  children: ReactNode;
  title: string;
  isSelected: boolean;
  className?: string;
}

function NodeWrapper({ children, title, isSelected, className }: NodeWrapperProps) {
  return (
    <div className={cn(
      "relative group transition-all duration-200 shadow-lg font-sans",
      isSelected ? "shadow-blue-500/50 ring-2 ring-blue-500 scale-105" : "hover:shadow-blue-500/20",
      className
    )}>
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-slate-700 border-2 border-slate-900 rounded-sm" />
      {children}
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-blue-500 border-2 border-slate-900 rounded-sm" />
      
      <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-mono font-medium text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">
        {title}
      </div>
    </div>
  );
}

interface FlowNodeData {
  label: string;
  stepNumber: number;
  [key: string]: unknown;
}

type FlowNodeProps = NodeProps<FlowNodeData>;

export const ReceiveNode = ({ data, selected }: FlowNodeProps) => (
  <NodeWrapper title={`Step ${data.stepNumber}: ${data.label}`} isSelected={!!selected} className="rounded-xl">
    <div className="bg-slate-700 border-2 border-slate-500 p-3 rounded-xl flex items-center justify-center w-16 h-16 text-slate-200">
      <ArrowDownToLine size={24} />
    </div>
  </NodeWrapper>
);

export const OperationNode = ({ data, selected }: FlowNodeProps) => (
  <NodeWrapper title={`Step ${data.stepNumber}: ${data.label}`} isSelected={!!selected} className="rounded-md">
    <div className="bg-blue-900/50 border-2 border-blue-500 p-3 rounded-md flex items-center justify-center w-16 h-16 text-blue-300 shadow-[inset_0_0_10px_rgba(59,130,246,0.2)]">
      <Settings size={28} />
    </div>
  </NodeWrapper>
);

export const InspectionNode = ({ data, selected }: FlowNodeProps) => (
  <NodeWrapper title={`Step ${data.stepNumber}: ${data.label}`} isSelected={!!selected} className="">
    <div className="bg-green-900/40 border-2 border-green-500 p-3 flex items-center justify-center w-16 h-16 text-green-400 rotate-45">
      <Search size={24} className="-rotate-45" />
    </div>
  </NodeWrapper>
);

export const TransportNode = ({ data, selected }: FlowNodeProps) => (
  <NodeWrapper title={`Step ${data.stepNumber}: ${data.label}`} isSelected={!!selected}>
    <div className="bg-slate-800 border-2 border-slate-600 p-3 flex items-center justify-center w-20 h-14 text-slate-300 -skew-x-12">
      <Truck size={24} className="skew-x-12" />
    </div>
  </NodeWrapper>
);

export const StorageNode = ({ data, selected }: FlowNodeProps) => (
  <NodeWrapper title={`Step ${data.stepNumber}: ${data.label}`} isSelected={!!selected}>
    <div className="bg-slate-800 border-2 border-slate-600 flex items-center justify-center w-16 h-16 text-slate-400" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }}>
      <Box size={20} className="-mt-4" />
    </div>
  </NodeWrapper>
);

export const DelayNode = ({ data, selected }: FlowNodeProps) => (
  <NodeWrapper title={`Step ${data.stepNumber}: ${data.label}`} isSelected={!!selected}>
    <div className="bg-amber-900/30 border-2 border-amber-500/50 p-3 flex items-center justify-center w-16 h-16 text-amber-500 rounded-r-full">
      <Clock size={24} className="-ml-2" />
    </div>
  </NodeWrapper>
);

export const ReworkNode = ({ data, selected }: FlowNodeProps) => (
  <NodeWrapper title={`Step ${data.stepNumber}: ${data.label}`} isSelected={!!selected} className="rounded-lg">
    <div className="bg-orange-900/40 border-2 border-orange-500 border-dashed p-3 rounded-lg flex items-center justify-center w-16 h-16 text-orange-400">
      <RefreshCw size={24} />
    </div>
  </NodeWrapper>
);

export const DecisionNode = ({ data, selected }: FlowNodeProps) => (
  <NodeWrapper title={`Step ${data.stepNumber}: ${data.label}`} isSelected={!!selected}>
    <div className="bg-yellow-900/40 border-2 border-yellow-500 p-3 flex items-center justify-center w-20 h-20 text-yellow-400 rotate-45">
      <HelpCircle size={28} className="-rotate-45" />
    </div>
    <Handle type="source" position={Position.Right} id="yes" className="w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-sm -mr-1" />
    <Handle type="source" position={Position.Left} id="no" className="w-3 h-3 bg-red-500 border-2 border-slate-900 rounded-sm -ml-1" />
  </NodeWrapper>
);

export const ShipNode = ({ data, selected }: FlowNodeProps) => (
  <NodeWrapper title={`Step ${data.stepNumber}: ${data.label}`} isSelected={!!selected} className="rounded-xl">
    <div className="bg-slate-700 border-2 border-slate-500 p-3 rounded-xl flex items-center justify-center w-16 h-16 text-slate-200">
      <ArrowUpFromLine size={24} />
    </div>
  </NodeWrapper>
);

export const nodeTypes = {
  RECEIVE: ReceiveNode,
  OPERATION: OperationNode,
  INSPECTION: InspectionNode,
  TRANSPORT: TransportNode,
  STORAGE: StorageNode,
  DELAY: DelayNode,
  REWORK: ReworkNode,
  DECISION: DecisionNode,
  SHIP: ShipNode,
};
