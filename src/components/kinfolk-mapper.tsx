'use client';

import { useState, useCallback, useMemo } from 'react';
import ReactFlow, {
  Controls,
  Background,
  applyEdgeChanges,
  addEdge,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  useReactFlow,
  ReactFlowProvider,
} from 'reactflow';
import 'reactflow/dist/base.css';

import { Plus, Users, GitFork } from 'lucide-react';
import { type FamilyMember, type Relationship } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { FamilyMemberNode } from '@/components/family-member-node';
import { EditMemberSheet } from '@/components/edit-member-sheet';
import { EditRelationshipModal } from './edit-relationship-modal';
import { useToast } from '@/hooks/use-toast';

const nodeTypes = {
  familyMember: FamilyMemberNode,
};

function KinfolkMapperFlow() {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const [isRelationshipModalOpen, setIsRelationshipModalOpen] = useState(false);
  const [newRelationship, setNewRelationship] = useState<Partial<Relationship> | null>(null);
  const { toast } = useToast();
  const reactFlowInstance = useReactFlow();

  const handleEditMember = useCallback((memberId: string) => {
    const member = members.find((m) => m.id === memberId);
    if (member) {
      setEditingMember(member);
      setIsSheetOpen(true);
    }
  }, [members]);

  const nodes: Node[] = useMemo(() => members.map(m => ({
    id: m.id,
    type: 'familyMember',
    position: m.position,
    data: { member: m, onEdit: handleEditMember },
  })), [members, handleEditMember]);
  
  const edges: Edge[] = useMemo(() => relationships.map(r => ({
    id: r.id,
    source: r.source,
    target: r.target,
    label: r.type,
    type: 'smoothstep',
    markerEnd: { type: 'arrowclosed' },
  })), [relationships]);

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => {
      changes.forEach(change => {
        if (change.type === 'position' && change.position) {
          setMembers(prevMembers => prevMembers.map(m => 
            m.id === change.id ? { ...m, position: change.position! } : m
          ));
        }
      });
    },
    [setMembers]
  );
  
  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => {
      setRelationships((prevRelationships) => {
        const updatedEdges = applyEdgeChanges(changes, edges);
        // This logic is flawed and needs to be improved
        // For now, we just clear relationships if an edge is removed
        if (changes.some(c => c.type === 'remove')) {
            const removedEdgeIds = new Set(changes.filter(c => c.type === 'remove').map(c => c.id));
            return prevRelationships.filter(r => !removedEdgeIds.has(r.id));
        }
        return prevRelationships;
      });
    },
    [edges]
  );

  const onConnect: OnConnect = useCallback((connection) => {
    if (connection.source && connection.target) {
      if (connection.source === connection.target) {
        toast({
          variant: 'destructive',
          title: 'Invalid Connection',
          description: 'Cannot connect a member to themselves.',
        });
        return;
      }
      setNewRelationship({ source: connection.source, target: connection.target });
      setIsRelationshipModalOpen(true);
    }
  }, [toast]);

  const handleAddMemberClick = () => {
    setEditingMember(null);
    setIsSheetOpen(true);
  };

  const handleSaveMember = (member: FamilyMember) => {
    const isEditing = !!editingMember;

    if (isEditing) {
      setMembers(members.map((m) => (m.id === member.id ? member : m)));
    } else {
      const pane = reactFlowInstance.getViewport();
      const newPosition = {
        x: -pane.x / pane.zoom + 100 + Math.random() * 200,
        y: -pane.y / pane.zoom + 100 + Math.random() * 100,
      };
      setMembers([...members, { ...member, position: newPosition }]);
    }
    setIsSheetOpen(false);
    setEditingMember(null);
  };

  const handleDeleteMember = (memberId: string) => {
    setMembers(members.filter((m) => m.id !== memberId));
    setRelationships(relationships.filter(r => r.source !== memberId && r.target !== memberId));
    setIsSheetOpen(false);
  };

  const handleSaveRelationship = (type: string) => {
    if (newRelationship && newRelationship.source && newRelationship.target) {
      const newEdge: Relationship = {
        id: `e${newRelationship.source}-${newRelationship.target}-${Math.random()}`,
        source: newRelationship.source,
        target: newRelationship.target,
        type: type,
      };
      setRelationships((rels) => [...rels, newEdge]);
    }
    setIsRelationshipModalOpen(false);
    setNewRelationship(null);
  };
  
  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Logo />
            <Button onClick={handleAddMemberClick}>
              <Plus className="mr-2 h-4 w-4" />
              Add Member
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1 w-full h-[calc(100vh-4rem)]">
        {members.length === 0 ? (
          <div className="text-center flex flex-col items-center justify-center h-full">
            <Users className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-headline font-semibold text-foreground mb-2">Your Family Tree is Empty</h2>
            <p className="text-muted-foreground mb-6 max-w-md">
              Start building your family tree by adding your first family member.
            </p>
            <Button size="lg" onClick={handleAddMemberClick}>
              <Plus className="mr-2 h-4 w-4" />
              Add First Member
            </Button>
          </div>
        ) : (
          <div className="w-full h-full relative">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              fitView
              className="bg-background"
            >
              <Controls />
              <Background />
              <div className="absolute top-4 left-4 z-10 p-2.5 bg-background/80 border rounded-lg shadow-sm">
                <div className="flex items-center gap-3">
                    <GitFork className="h-5 w-5 text-muted-foreground" />
                    <div>
                        <p className="text-sm font-medium">Create Connections</p>
                        <p className="text-xs text-muted-foreground">Drag between dots to link family members.</p>
                    </div>
                </div>
              </div>
            </ReactFlow>
          </div>
        )}
      </main>
      <EditMemberSheet
        isOpen={isSheetOpen}
        onOpenChange={(isOpen) => {
          if(!isOpen) setEditingMember(null);
          setIsSheetOpen(isOpen)
        }}
        onSave={handleSaveMember}
        onDelete={handleDeleteMember}
        member={editingMember}
        allMembers={members}
      />
      <EditRelationshipModal
        isOpen={isRelationshipModalOpen}
        onClose={() => setIsRelationshipModalOpen(false)}
        onSave={handleSaveRelationship}
      />
    </div>
  );
}

export default function KinfolkMapper() {
  return (
    <ReactFlowProvider>
      <KinfolkMapperFlow />
    </ReactFlowProvider>
  );
}
