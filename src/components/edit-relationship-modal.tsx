'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface EditRelationshipModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (type: string) => void;
}

const relationshipTypes = ['spouse', 'parent', 'child', 'sibling'];

export function EditRelationshipModal({
  isOpen,
  onClose,
  onSave,
}: EditRelationshipModalProps) {
  const [type, setType] = useState('');

  const handleSave = () => {
    if (type) {
      onSave(type);
      setType('');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Define Relationship</DialogTitle>
          <DialogDescription>
            Select the relationship between the two family members.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Select value={type} onValueChange={setType}>
            <SelectTrigger>
              <SelectValue placeholder="Select a relationship type" />
            </SelectTrigger>
            <SelectContent>
              {relationshipTypes.map((rel) => (
                <SelectItem key={rel} value={rel}>
                  <span className="capitalize">{rel}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!type}>
            Save Relationship
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
