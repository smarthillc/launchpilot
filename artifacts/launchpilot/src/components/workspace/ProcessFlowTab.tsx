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
  type Node,
  type Edge,
  type Connection,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useGetProcessFlow, useListProcessFlows } from "@workspace/api-client-react";
import type { ProcessNode as ApiProcessNode } from "@workspace/api-client-react";
import { useWorkspaceStore, type ProcessFlowAction, type ProcessNodeType } from "@/lib/store";
import { nodeTypes } from './ProcessNodes';
import dagre from 'dagre';
import { FileText, Settings, ShieldAlert, Wrench } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { cn } from '@/lib/utils';

interface FlowNodeData {
  label: string;
  stepNumber: number;
  fullData: ApiProcessNode;
  highlighted?: boolean;
  [key: string]: unknown;
}

type FlowNode = Node<FlowNodeData>;

const getLayoutedElements = (nodes: FlowNode[], edges: Edge[], direction = 'TB') => {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  const isHorizontal = direction === 'LR';
  g.setGraph({ rankdir: direction });

  nodes.forEach((node) => {
    g.setNode(node.id, { width: 80, height: 80 });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  const layoutedNodes: FlowNode[] = nodes.map((node) => {
    const pos = g.node(node.id);
    return {
      ...node,
      targetPosition: isHorizontal ? Position.Left : Position.Top,
      sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
      position: {
        x: pos.x - 40,
        y: pos.y - 40,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
};

function applyGraphAction(
  action: ProcessFlowAction,
  currentNodes: FlowNode[],
  currentEdges: Edge[],
): { nodes: FlowNode[]; edges: Edge[] } {
  switch (action.operation) {
    case 'add_node': {
      const newId = action.node_id || `node-${Date.now()}`;
      const validNodeTypes: ProcessNodeType[] = ['OPERATION', 'INSPECTION', 'TRANSPORT', 'STORAGE', 'DELAY', 'REWORK', 'DECISION', 'RECEIVE', 'SHIP'];
      const nodeType: ProcessNodeType = (action.node_type && validNodeTypes.includes(action.node_type)) ? action.node_type : 'OPERATION';
      const newNode: FlowNode = {
        id: newId,
        type: nodeType,
        position: action.position || { x: 300, y: currentNodes.length * 120 },
        data: {
          label: action.label || 'New Node',
          stepNumber: currentNodes.length + 1,
          fullData: {
            id: Date.now(),
            processFlowId: 0,
            nodeType,
            stepNumber: currentNodes.length + 1,
            operationName: action.label || 'New Node',
            positionX: action.position?.x ?? 300,
            positionY: action.position?.y ?? currentNodes.length * 120,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        },
      };
      return { nodes: [...currentNodes, newNode], edges: currentEdges };
    }

    case 'remove_node': {
      if (!action.node_id) return { nodes: currentNodes, edges: currentEdges };
      return {
        nodes: currentNodes.filter(n => n.id !== action.node_id),
        edges: currentEdges.filter(e => e.source !== action.node_id && e.target !== action.node_id),
      };
    }

    case 'connect': {
      if (!action.source || !action.target) return { nodes: currentNodes, edges: currentEdges };
      const newEdge: Edge = {
        id: `e-${action.source}-${action.target}`,
        source: action.source,
        target: action.target,
        type: 'smoothstep',
        markerEnd: { type: MarkerType.ArrowClosed, color: '#3B82F6' },
        style: { stroke: '#3B82F6', strokeWidth: 2 },
      };
      return { nodes: currentNodes, edges: [...currentEdges, newEdge] };
    }

    case 'highlight': {
      if (!action.node_id) return { nodes: currentNodes, edges: currentEdges };
      return {
        nodes: currentNodes.map(n =>
          n.id === action.node_id
            ? { ...n, data: { ...n.data, highlighted: true }, style: { border: '2px solid #EAB308', borderRadius: '8px' } }
            : n
        ),
        edges: currentEdges,
      };
    }

    default:
      return { nodes: currentNodes, edges: currentEdges };
  }
}

export function ProcessFlowTab() {
  const programId = useWorkspaceStore(s => s.selectedProgramId);
  const selectedNodeId = useWorkspaceStore(s => s.selectedNodeId);
  const setSelectedNodeId = useWorkspaceStore(s => s.setSelectedNodeId);
  const pendingGraphAction = useWorkspaceStore(s => s.pendingGraphAction);
  const clearPendingGraphAction = useWorkspaceStore(s => s.clearPendingGraphAction);

  const { data: flows } = useListProcessFlows(programId ?? 0, { query: { enabled: !!programId } });
  const flowId = flows?.[0]?.id;
  const { data: flowData, isLoading } = useGetProcessFlow(flowId ?? 0, { query: { enabled: !!flowId } });

  const [nodes, setNodes, onNodesChange] = useNodesState<FlowNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  useEffect(() => {
    if (flowData) {
      const initialNodes: FlowNode[] = flowData.nodes.map((n: ApiProcessNode) => ({
        id: n.id.toString(),
        type: n.nodeType,
        position: {
          x: typeof n.positionX === 'string' ? parseFloat(n.positionX) || 0 : n.positionX,
          y: typeof n.positionY === 'string' ? parseFloat(n.positionY) || 0 : n.positionY,
        },
        data: {
          label: n.operationName,
          stepNumber: n.stepNumber,
          fullData: n,
        },
      }));

      const initialEdges: Edge[] = flowData.edges.map(e => ({
        id: e.id.toString(),
        source: e.sourceNodeId.toString(),
        target: e.targetNodeId.toString(),
        type: 'smoothstep',
        animated: e.edgeType !== 'STANDARD',
        label: e.label,
        markerEnd: { type: MarkerType.ArrowClosed, color: '#3B82F6' },
        style: { stroke: '#3B82F6', strokeWidth: 2 },
      }));

      const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(initialNodes, initialEdges);
      setNodes(layoutedNodes);
      setEdges(layoutedEdges);
    }
  }, [flowData, setNodes, setEdges]);

  useEffect(() => {
    if (pendingGraphAction) {
      const result = applyGraphAction(pendingGraphAction, nodes, edges);
      if (pendingGraphAction.operation === 'add_node' || pendingGraphAction.operation === 'remove_node' || pendingGraphAction.operation === 'connect') {
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(result.nodes, result.edges);
        setNodes(layoutedNodes);
        setEdges(layoutedEdges);
      } else {
        setNodes(result.nodes);
        setEdges(result.edges);
      }
      clearPendingGraphAction();
    }
  }, [pendingGraphAction, nodes, edges, setNodes, setEdges, clearPendingGraphAction]);

  const onConnect = useCallback((params: Connection) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const selectedNode = useMemo((): FlowNode | undefined => {
    if (selectedNodeId) return nodes.find(n => n.id === selectedNodeId);
    return undefined;
  }, [nodes, selectedNodeId]);

  const selectedFullData = selectedNode?.data?.fullData;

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
            nodeColor={(n) => {
              if (n.type === 'OPERATION') return '#3B82F6';
              if (n.type === 'INSPECTION') return '#22C55E';
              if (n.type === 'DECISION') return '#EAB308';
              return '#475569';
            }}
          />
        </ReactFlow>
      </div>

      <div className={cn(
        "w-80 bg-slate-900 border-l border-slate-800 shadow-2xl transition-all duration-300 flex flex-col absolute right-0 top-0 bottom-0 z-10",
        selectedNode ? "translate-x-0" : "translate-x-full"
      )}>
        {selectedNode && selectedFullData && (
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
                  <p>{selectedFullData.operationDescription || 'No description provided.'}</p>
                  <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-700/50 font-mono text-xs">
                    <div>Cycle Time: <span className="text-blue-400">{selectedFullData.cycleTimeSeconds ? `${selectedFullData.cycleTimeSeconds}s` : 'N/A'}</span></div>
                    <div>Station: <span className="text-blue-400">{selectedFullData.workstationId || 'N/A'}</span></div>
                    <div>Step #: <span className="text-blue-400">{selectedFullData.stepNumber}</span></div>
                    <div>Node ID: <span className="text-blue-400">{selectedFullData.id}</span></div>
                  </div>
                </CardContent>
              </Card>

              {selectedFullData.specialCharacteristics && (
                <Card className="bg-amber-950/20 border-amber-900/50">
                  <CardHeader className="p-3 pb-0">
                    <CardTitle className="text-xs text-amber-400 flex items-center gap-2 uppercase tracking-wider">
                      <ShieldAlert className="w-3 h-3" /> Special Characteristics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-2 text-sm text-slate-300">
                    <p className="text-xs">{selectedFullData.specialCharacteristics}</p>
                  </CardContent>
                </Card>
              )}

              {selectedFullData.bomItemIds && selectedFullData.bomItemIds.length > 0 && (
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader className="p-3 pb-0">
                    <CardTitle className="text-xs text-slate-400 flex items-center gap-2 uppercase tracking-wider">
                      <Wrench className="w-3 h-3" /> Linked BOM Items
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-2 text-sm text-slate-300">
                    <div className="space-y-1 text-xs font-mono">
                      {selectedFullData.bomItemIds.map((id: number) => (
                        <div key={id} className="px-2 py-1 bg-slate-700/50 rounded">BOM Item #{id}</div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card className="bg-red-950/20 border-red-900/50">
                <CardHeader className="p-3 pb-0">
                  <CardTitle className="text-xs text-red-400 flex items-center gap-2 uppercase tracking-wider">
                    <ShieldAlert className="w-3 h-3" /> PFMEA Failure Modes
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-2 text-sm text-slate-300">
                  <div className="space-y-2 text-xs">
                    {selectedFullData.nodeType === "OPERATION" ? (
                      <>
                        <div className="px-2 py-1.5 bg-slate-700/50 rounded flex justify-between">
                          <span>Dimensional out of spec</span>
                          <span className="text-amber-400 font-mono">RPN: 120</span>
                        </div>
                        <div className="px-2 py-1.5 bg-slate-700/50 rounded flex justify-between">
                          <span>Surface finish defect</span>
                          <span className="text-green-400 font-mono">RPN: 48</span>
                        </div>
                      </>
                    ) : selectedFullData.nodeType === "INSPECTION" ? (
                      <div className="px-2 py-1.5 bg-slate-700/50 rounded flex justify-between">
                        <span>Measurement error</span>
                        <span className="text-amber-400 font-mono">RPN: 80</span>
                      </div>
                    ) : (
                      <p className="text-slate-500 italic">No failure modes for this node type</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-blue-950/20 border-blue-900/50">
                <CardHeader className="p-3 pb-0">
                  <CardTitle className="text-xs text-blue-400 flex items-center gap-2 uppercase tracking-wider">
                    <FileText className="w-3 h-3" /> Control Plan Items
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-2 text-sm text-slate-300">
                  <div className="space-y-2 text-xs">
                    {(selectedFullData.nodeType === "OPERATION" || selectedFullData.nodeType === "INSPECTION") ? (
                      <>
                        <div className="px-2 py-1.5 bg-slate-700/50 rounded">
                          <div className="flex justify-between mb-1">
                            <span className="text-slate-400">Characteristic</span>
                            <span>Critical dimension</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Method</span>
                            <span>100% measurement</span>
                          </div>
                        </div>
                        <div className="px-2 py-1.5 bg-slate-700/50 rounded">
                          <div className="flex justify-between mb-1">
                            <span className="text-slate-400">Reaction Plan</span>
                            <span>Quarantine & re-inspect</span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <p className="text-slate-500 italic">No control plan items for this node type</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-green-950/20 border-green-900/50">
                <CardHeader className="p-3 pb-0">
                  <CardTitle className="text-xs text-green-400 flex items-center gap-2 uppercase tracking-wider">
                    <FileText className="w-3 h-3" /> Work Instructions
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-2 text-sm text-slate-300">
                  <div className="space-y-1 text-xs">
                    {selectedFullData.operationDescription ? (
                      <p>{selectedFullData.operationDescription}</p>
                    ) : (
                      <p className="text-slate-500 italic">No work instructions documented</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader className="p-3 pb-0">
                  <CardTitle className="text-xs text-slate-400 flex items-center gap-2 uppercase tracking-wider">
                    <FileText className="w-3 h-3" /> Node Metadata
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-2 text-sm text-slate-300">
                  <div className="space-y-1 text-xs font-mono">
                    <div className="flex justify-between"><span className="text-slate-500">Flow ID:</span> <span>{selectedFullData.processFlowId}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Position:</span> <span>({selectedFullData.positionX}, {selectedFullData.positionY})</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Created:</span> <span>{new Date(selectedFullData.createdAt).toLocaleDateString()}</span></div>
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
