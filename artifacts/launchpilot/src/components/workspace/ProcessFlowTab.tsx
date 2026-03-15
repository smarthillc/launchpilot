import { useCallback, useEffect, useMemo } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useGetProcessFlow, useListProcessFlows } from "@workspace/api-client-react";
import { useWorkspaceStore } from "@/lib/store";
import { nodeTypes } from './ProcessNodes';
import dagre from 'dagre';
import { FileText, Settings, ShieldAlert, Wrench } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { cn } from '@/lib/utils';

// Layout algorithm
const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

const getLayoutedElements = (nodes: any[], edges: any[], direction = 'TB') => {
  const isHorizontal = direction === 'LR';
  dagreGraph.setGraph({ rankdir: direction });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: 80, height: 80 });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      targetPosition: isHorizontal ? 'left' : 'top',
      sourcePosition: isHorizontal ? 'right' : 'bottom',
      position: {
        x: nodeWithPosition.x - 40,
        y: nodeWithPosition.y - 40,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
};

export function ProcessFlowTab() {
  const programId = useWorkspaceStore(s => s.selectedProgramId);
  const selectedNodeId = useWorkspaceStore(s => s.selectedNodeId);
  const setSelectedNodeId = useWorkspaceStore(s => s.setSelectedNodeId);

  const { data: flows } = useListProcessFlows(programId ?? 0, { query: { enabled: !!programId } });
  const flowId = flows?.[0]?.id;
  const { data: flowData, isLoading } = useGetProcessFlow(flowId ?? 0, { query: { enabled: !!flowId } });

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    if (flowData) {
      const initialNodes = flowData.nodes.map(n => ({
        id: n.id.toString(),
        type: n.nodeType,
        position: { x: parseFloat(n.positionX) || 0, y: parseFloat(n.positionY) || 0 },
        data: { 
          label: n.operationName, 
          stepNumber: n.stepNumber,
          fullData: n 
        },
      }));

      const initialEdges = flowData.edges.map(e => ({
        id: e.id.toString(),
        source: e.sourceNodeId.toString(),
        target: e.targetNodeId.toString(),
        type: 'smoothstep',
        animated: e.edgeType !== 'STANDARD',
        label: e.label,
        markerEnd: { type: MarkerType.ArrowClosed, color: '#3B82F6' },
        style: { stroke: '#3B82F6', strokeWidth: 2 },
      }));

      // Apply auto layout
      const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(initialNodes, initialEdges);
      setNodes(layoutedNodes);
      setEdges(layoutedEdges);
    }
  }, [flowData, setNodes, setEdges]);

  const onConnect = useCallback((params: any) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const selectedNode = useMemo(() => {
    if (selectedNodeId) return nodes.find(n => n.id === selectedNodeId);
    return null;
  }, [nodes, selectedNodeId]);

  if (isLoading) return <div className="p-8 text-slate-400 h-full bg-slate-900">Loading process flow...</div>;

  return (
    <div className="w-full h-full flex bg-slate-950 relative">
      <div className="flex-1 h-full relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_event, node) => setSelectedNodeId(node.id)}
          onPaneClick={() => setSelectedNodeId(null)}
          nodeTypes={nodeTypes}
          fitView
          className="bg-slate-950"
        >
          <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="#334155" />
          <Controls className="fill-slate-200" />
          <MiniMap 
            nodeColor={(n: any) => {
              if (n.type === 'OPERATION') return '#3B82F6';
              if (n.type === 'INSPECTION') return '#22C55E';
              if (n.type === 'DECISION') return '#EAB308';
              return '#475569';
            }}
          />
        </ReactFlow>
      </div>

      {/* Slide-out Detail Panel */}
      <div className={cn(
        "w-80 bg-slate-900 border-l border-slate-800 shadow-2xl transition-all duration-300 flex flex-col absolute right-0 top-0 bottom-0 z-10",
        selectedNode ? "translate-x-0" : "translate-x-full"
      )}>
        {selectedNode && selectedNode.data.fullData && (
          <>
            <div className="p-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur shrink-0 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-100 mb-1">
                  Step {selectedNode.data.stepNumber}: {selectedNode.data.label}
                </h3>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                  Type: {selectedNode.type}
                </span>
              </div>
              <button 
                onClick={() => setSelectedNodeId(null)}
                className="text-slate-500 hover:text-slate-300 p-1"
              >
                ✕
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader className="p-3 pb-0">
                  <CardTitle className="text-xs text-slate-400 flex items-center gap-2 uppercase tracking-wider">
                    <Settings className="w-3 h-3" /> Operation Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 text-sm text-slate-300 space-y-2">
                  <p>{(selectedNode.data.fullData as any).operationDescription || 'No description provided.'}</p>
                  <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-700/50 font-mono text-xs">
                    <div>Cycle Time: <span className="text-blue-400">{(selectedNode.data.fullData as any).cycleTimeSeconds ? `${(selectedNode.data.fullData as any).cycleTimeSeconds}s` : 'N/A'}</span></div>
                    <div>Station: <span className="text-blue-400">{(selectedNode.data.fullData as any).workstationId || 'N/A'}</span></div>
                    <div>Step #: <span className="text-blue-400">{(selectedNode.data.fullData as any).stepNumber}</span></div>
                    <div>Node ID: <span className="text-blue-400">{(selectedNode.data.fullData as any).id}</span></div>
                  </div>
                </CardContent>
              </Card>

              {(selectedNode.data.fullData as any).specialCharacteristics && (
                <Card className="bg-amber-950/20 border-amber-900/50">
                  <CardHeader className="p-3 pb-0">
                    <CardTitle className="text-xs text-amber-400 flex items-center gap-2 uppercase tracking-wider">
                      <ShieldAlert className="w-3 h-3" /> Special Characteristics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-2 text-sm text-slate-300">
                    <p className="text-xs">{(selectedNode.data.fullData as any).specialCharacteristics}</p>
                  </CardContent>
                </Card>
              )}

              {(selectedNode.data.fullData as any).bomItemIds && (selectedNode.data.fullData as any).bomItemIds.length > 0 && (
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader className="p-3 pb-0">
                    <CardTitle className="text-xs text-slate-400 flex items-center gap-2 uppercase tracking-wider">
                      <Wrench className="w-3 h-3" /> Linked BOM Items
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-2 text-sm text-slate-300">
                    <div className="space-y-1 text-xs font-mono">
                      {(selectedNode.data.fullData as any).bomItemIds.map((id: number) => (
                        <div key={id} className="px-2 py-1 bg-slate-700/50 rounded">BOM Item #{id}</div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader className="p-3 pb-0">
                  <CardTitle className="text-xs text-slate-400 flex items-center gap-2 uppercase tracking-wider">
                    <FileText className="w-3 h-3" /> Node Metadata
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-2 text-sm text-slate-300">
                  <div className="space-y-1 text-xs font-mono">
                    <div className="flex justify-between"><span className="text-slate-500">Flow ID:</span> <span>{(selectedNode.data.fullData as any).processFlowId}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Position:</span> <span>({(selectedNode.data.fullData as any).positionX}, {(selectedNode.data.fullData as any).positionY})</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Created:</span> <span>{new Date((selectedNode.data.fullData as any).createdAt).toLocaleDateString()}</span></div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
