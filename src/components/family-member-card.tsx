'use client';

import { motion } from 'framer-motion';
import { User, MapPin, Cake, Pencil } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { type FamilyMember } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from './ui/button';

interface FamilyMemberCardProps {
  member: FamilyMember;
  onEdit: (id: string) => void;
}

export function FamilyMemberCard({ member, onEdit }: FamilyMemberCardProps) {
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      return format(parseISO(dateString), 'MMMM d, yyyy');
    } catch (e) {
      return dateString;
    }
  };

  const calculateAge = (dateString?: string) => {
    if (!dateString) return 'Age unknown';
    try {
      const age = new Date().getFullYear() - parseISO(dateString).getFullYear();
      return `${age} years old`;
    } catch {
      return 'Age unknown';
    }
  }

  return (
    <Card
      className="w-64 bg-card shadow-lg rounded-lg border-2 border-transparent hover:border-primary/50 transition-colors duration-300"
      aria-label={member.name}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="font-headline text-lg mb-1">{member.name}</CardTitle>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(member.id)}>
            <Pencil className="w-4 h-4" />
          </Button>
        </div>
        <CardDescription>
          {calculateAge(member.dateOfBirth)}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex items-center gap-3">
          <Cake className="w-4 h-4 text-muted-foreground shrink-0" />
          <span>{formatDate(member.dateOfBirth)}</span>
        </div>
        <div className="flex items-center gap-3">
          <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
          <span className="truncate">{member.placeOfBirth || 'N/A'}</span>
        </div>
      </CardContent>
    </Card>
  );
}
