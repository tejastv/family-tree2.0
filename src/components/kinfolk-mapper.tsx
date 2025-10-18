'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Users } from 'lucide-react';
import { type FamilyMember } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { FamilyMemberCard } from '@/components/family-member-card';
import { EditMemberSheet } from '@/components/edit-member-sheet';

export default function KinfolkMapper() {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handleAddMemberClick = () => {
    setEditingMember(null);
    setIsSheetOpen(true);
  };

  const handleEditMember = (memberId: string) => {
    const member = members.find((m) => m.id === memberId);
    if (member) {
      setEditingMember(member);
      setIsSheetOpen(true);
    }
  };

  const handleSaveMember = (member: FamilyMember) => {
    if (editingMember) {
      setMembers(members.map((m) => (m.id === member.id ? member : m)));
    } else {
      setMembers([...members, member]);
    }
    setIsSheetOpen(false);
  };

  const handleDeleteMember = (memberId: string) => {
    setMembers(members.filter((m) => m.id !== memberId));
    setIsSheetOpen(false);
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
      <main className="flex-1 container mx-auto p-4 sm:p-6 lg:p-8">
        {members.length === 0 ? (
          <div className="text-center flex flex-col items-center justify-center h-[50vh]">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            <AnimatePresence>
              {members.map((member) => (
                <motion.div
                  key={member.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3 }}
                >
                  <FamilyMemberCard member={member} onEdit={handleEditMember} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
      <EditMemberSheet
        isOpen={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        onSave={handleSaveMember}
        onDelete={handleDeleteMember}
        member={editingMember}
        allMembers={members}
      />
    </div>
  );
}
