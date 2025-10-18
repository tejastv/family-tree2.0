'use client';

import { motion } from 'framer-motion';
import { User, MapPin, Cake } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { type FamilyMember } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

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

  return (
    <motion.div whileHover={{ y: -5, scale: 1.02 }} className="h-full">
      <Card
        className="h-full cursor-pointer transition-all duration-300 ease-in-out shadow-md hover:shadow-primary/20 hover:border-primary/50"
        onClick={() => onEdit(member.id)}
        aria-label={`Edit ${member.name}`}
      >
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="font-headline text-lg mb-1">{member.name}</CardTitle>
            <div className="p-2 bg-primary/10 rounded-full">
              <User className="w-5 h-5 text-primary" />
            </div>
          </div>
          <CardDescription>
            {member.dateOfBirth
              ? `Born ${new Date().getFullYear() - parseISO(member.dateOfBirth).getFullYear()} years ago`
              : 'Age unknown'}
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
    </motion.div>
  );
}
