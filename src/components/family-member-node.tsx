'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { FamilyMemberCard } from './family-member-card';
import { type FamilyMember } from '@/lib/types';

interface FamilyMemberNodeProps extends NodeProps {
  data: {
    member: FamilyMember;
    onEdit: (id: string) => void;
  };
}

export const FamilyMemberNode = memo(({ data }: FamilyMemberNodeProps) => {
  return (
    <>
      <Handle
        type="source"
        position={Position.Top}
        id="top"
        className="!bg-primary !w-3 !h-3"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!bg-primary !w-3 !h-3"
      />
      <FamilyMemberCard member={data.member} onEdit={data.onEdit} />
       <Handle
        type="target"
        position={Position.Bottom}
        id="bottom"
        className="!bg-primary !w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!bg-primary !w-3 !h-3"
      />
    </>
  );
});

FamilyMemberNode.displayName = 'FamilyMemberNode';
